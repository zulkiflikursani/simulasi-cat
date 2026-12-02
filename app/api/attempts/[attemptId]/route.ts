import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { checkAttemptOwnership } from '@/lib/auth'
import { expireIfNeeded, finalizeAttempt, isFinishedStatus, sanitizeAttempt } from '@/lib/exam'

/**
 * GET: data attempt untuk halaman ujian/hasil.
 * - auto-submit bila waktu habis (EXAM-08/10.2),
 * - data kunci/pembahasan dibersihkan sesuai status dan tier (FREE-11).
 */
export async function GET(req: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  try {
    const { attemptId } = await params

    const guard = await checkAttemptOwnership(req, attemptId)
    if (!guard.ok) {
      return NextResponse.json({ error: guard.error }, { status: guard.status })
    }

    await expireIfNeeded(attemptId)

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        attempt_questions: {
          include: {
            answer: true,
            question_version: {
              include: {
                options: { orderBy: { label: 'asc' } },
                question: { select: { category: true, subtopic_code: true, question_type: true } },
              },
            },
          },
        },
        results: true,
        package: { select: { code: true, title: true, scoring_config: true, question_count: true } },
      },
    })

    if (!attempt) {
      return NextResponse.json({ error: 'Attempt tidak ditemukan' }, { status: 404 })
    }

    const sanitized = sanitizeAttempt(attempt, { isPaid: attempt.source === 'PAID' })
    return NextResponse.json({ attempt: sanitized })
  } catch (e) {
    console.error('Get attempt error:', e)
    return NextResponse.json({ error: 'Gagal memuat attempt' }, { status: 500 })
  }
}

/**
 * POST: submit manual. Idempoten; attempt yang sudah selesai tidak dinilai ulang,
 * dan attempt yang waktunya habis diselesaikan sebagai AUTO_SUBMITTED.
 */
export async function POST(req: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  try {
    const { attemptId } = await params

    const guard = await checkAttemptOwnership(req, attemptId)
    if (!guard.ok) {
      return NextResponse.json({ error: guard.error }, { status: guard.status })
    }

    const before = await prisma.attempt.findUnique({
      where: { id: attemptId },
      select: { status: true, ends_at: true, results: { select: { id: true, total_score: true } } },
    })
    if (!before) {
      return NextResponse.json({ error: 'Attempt tidak ditemukan' }, { status: 404 })
    }

    const expired = before.ends_at != null && Date.now() >= before.ends_at.getTime()
    const outcome = await finalizeAttempt(attemptId, { auto: expired })

    if (!outcome) {
      return NextResponse.json({ error: 'Attempt tidak ditemukan' }, { status: 404 })
    }

    return NextResponse.json({
      ok: true,
      attempt: { id: attemptId, status: outcome.status, score: outcome.score },
      result: { total_score: outcome.score },
      auto_submitted: outcome.status !== 'SUBMITTED',
    })
  } catch (e) {
    console.error('Submit attempt error:', e)
    return NextResponse.json({ error: 'Gagal mengirim ujian' }, { status: 500 })
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  // Placeholder eksplisit: perubahan status attempt hanya lewat POST (submit/auto-submit).
  const { attemptId } = await params
  const guard = await checkAttemptOwnership(req, attemptId)
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status })
  }
  const attempt = await prisma.attempt.findUnique({ where: { id: attemptId }, select: { status: true } })
  return NextResponse.json({ status: attempt?.status, finished: attempt ? isFinishedStatus(attempt.status) : false })
}
