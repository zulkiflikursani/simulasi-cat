import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { checkAttemptOwnership } from '@/lib/auth'
import { ensureDeviceForRequest } from '@/lib/device'
import { expireIfNeeded } from '@/lib/exam'

/**
 * Simpan jawaban (autosave). Ditolak bila:
 * - perangkat tidak aktif (DEV-03),
 * - attempt sudah selesai atau waktunya habis (EXAM-08),
 * - label opsi bukan milik soal tersebut.
 */
export async function POST(req: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  try {
    const { attemptId } = await params
    const body = (await req.json().catch(() => ({}))) as {
      question_version_id?: string
      option_label?: string
    }
    const { question_version_id, option_label } = body

    if (!question_version_id || !option_label) {
      return NextResponse.json(
        { error: 'question_version_id dan option_label wajib diisi' },
        { status: 400 }
      )
    }

    const guard = await checkAttemptOwnership(req, attemptId)
    if (!guard.ok) {
      return NextResponse.json({ error: guard.error }, { status: guard.status })
    }

    const deviceGuard = await ensureDeviceForRequest(req, guard.userId)
    if (!deviceGuard.ok) {
      return NextResponse.json(
        { error: deviceGuard.error, code: deviceGuard.code },
        { status: deviceGuard.status }
      )
    }

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      select: { status: true, ends_at: true },
    })
    if (!attempt) {
      return NextResponse.json({ error: 'Attempt tidak ditemukan' }, { status: 404 })
    }
    if (attempt.status !== 'STARTED') {
      return NextResponse.json(
        { error: 'Ujian sudah selesai', code: 'ATTEMPT_FINISHED' },
        { status: 409 }
      )
    }
    if (attempt.ends_at && Date.now() >= attempt.ends_at.getTime()) {
      await expireIfNeeded(attemptId)
      return NextResponse.json(
        { error: 'Waktu ujian telah habis', code: 'ATTEMPT_EXPIRED' },
        { status: 409 }
      )
    }

    const aq = await prisma.attemptQuestion.findFirst({
      where: { attempt_id: attemptId, question_version_id },
      include: { question_version: { include: { options: { select: { label: true } } } } },
    })
    if (!aq) {
      return NextResponse.json({ error: 'Soal tidak ditemukan pada attempt ini' }, { status: 404 })
    }
    if (!aq.question_version.options.some((o) => o.label === option_label)) {
      return NextResponse.json({ error: 'Opsi jawaban tidak valid' }, { status: 400 })
    }

    const answer = await prisma.answer.upsert({
      where: { attempt_question_id: aq.id },
      create: {
        attempt_id: attemptId,
        attempt_question_id: aq.id,
        option_label,
      },
      update: { option_label, saved_at: new Date() },
    })

    return NextResponse.json({ ok: true, answer })
  } catch (e) {
    console.error('Save answer error:', e)
    return NextResponse.json({ error: 'Gagal menyimpan jawaban' }, { status: 500 })
  }
}
