import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveUserId } from '@/lib/auth'
import { ensureDeviceForRequest } from '@/lib/device'
import { finalizeAttempt } from '@/lib/exam'
import { reservePaidAttempt } from '@/lib/entitlement'

/**
 * Latihan 10 soal untuk satu subtopik, dipicu dari panel kelemahan di halaman hasil.
 *
 * - Hanya peserta dengan entitlement berbayar aktif yang boleh berlatih. Setiap
 *   latihan baru memotong 1 kuota attempt, sama seperti tryout berbayar, supaya
 *   tombol ini tidak bisa dipakai berulang tanpa batas. Attempt yang dilanjutkan
 *   tidak memotong kuota lagi.
 * - Soal diambil dari bank aktif pada subtopik yang sama, bukan dari paket asal.
 * - Attempt yang masih berjalan dilanjutkan, bukan dibuat baru.
 * - Attempt baru memakai paket asal sebagai konteks aturan skor dan `.source = PAID`
 *   agar pembahasan bisa dibuka.
 */

const DRILL_QUESTION_COUNT = 10
const DRILL_SECONDS_PER_QUESTION = 90

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      userId?: string
      attempt_id?: string
      subtopic_code?: string
    }

    const auth = await resolveUserId(req, body.userId)
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }
    const userId = auth.userId

    const sourceAttemptId = body.attempt_id?.trim()
    const subtopicCode = body.subtopic_code?.trim()
    if (!sourceAttemptId || !subtopicCode) {
      return NextResponse.json(
        { error: 'attempt_id dan subtopic_code wajib diisi' },
        { status: 400 }
      )
    }

    const deviceGuard = await ensureDeviceForRequest(req, userId)
    if (!deviceGuard.ok) {
      return NextResponse.json(
        { error: deviceGuard.error, code: deviceGuard.code },
        { status: deviceGuard.status }
      )
    }

    const source = await prisma.attempt.findFirst({
      where: { id: sourceAttemptId, user_id: userId },
      select: {
        id: true,
        package_version_id: true,
        attempt_questions: {
          select: {
            question_version: { select: { question: { select: { subtopic_code: true } } } },
          },
        },
      },
    })
    if (!source) {
      return NextResponse.json({ error: 'Hasil ujian tidak ditemukan' }, { status: 404 })
    }

    const belongsToSource = source.attempt_questions.some(
      (aq) => aq.question_version.question?.subtopic_code === subtopicCode
    )
    if (!belongsToSource) {
      return NextResponse.json(
        { error: 'Subtopik ini tidak ada pada ujian tersebut' },
        { status: 400 }
      )
    }

    const running = await prisma.attempt.findFirst({
      where: { user_id: userId, status: 'STARTED' },
      orderBy: { started_at: 'desc' },
    })
    if (running) {
      if (running.ends_at && Date.now() >= running.ends_at.getTime()) {
        await finalizeAttempt(running.id, { auto: true })
      } else {
        return NextResponse.json({
          attempt: {
            id: running.id,
            status: running.status,
            source: running.source,
            question_count: running.question_count,
            started_at: running.started_at,
            ends_at: running.ends_at,
          },
          resumed: true,
        })
      }
    }

    const bank = await prisma.question.findMany({
      where: { status: 'ACTIVE', subtopic_code: subtopicCode, current_version_id: { not: null } },
      select: { current_version_id: true },
    })
    const versionIds = shuffle(
      bank
        .map((question) => question.current_version_id)
        .filter((id): id is string => Boolean(id))
    ).slice(0, DRILL_QUESTION_COUNT)

    if (versionIds.length === 0) {
      return NextResponse.json(
        { error: 'Belum ada soal latihan untuk subtopik ini', code: 'NO_DRILL_QUESTIONS' },
        { status: 409 }
      )
    }

    const now = new Date()
    const endsAt = new Date(now.getTime() + versionIds.length * DRILL_SECONDS_PER_QUESTION * 1000)

    // Pemotongan 1 kuota dan pembuatan attempt terjadi dalam satu transaksi:
    // bila pembuatan attempt gagal, kuota tidak ikut terpakai.
    let paidFailure: 'NO_ENTITLEMENT' | 'QUOTA_EXHAUSTED' | 'EXPIRED' | null = null
    const attempt = await prisma
      .$transaction(async (tx) => {
        const reservation = await reservePaidAttempt(tx, userId)
        if (!reservation.ok) {
          paidFailure = reservation.reason
          throw new Error('PAID_NOT_AVAILABLE')
        }

        const created = await tx.attempt.create({
          data: {
            user_id: userId,
            entitlement_id: reservation.entitlementId,
            package_version_id: source.package_version_id,
            source: 'PAID',
            status: 'STARTED',
            question_count: versionIds.length,
            started_at: now,
            ends_at: endsAt,
          },
        })
        await tx.attemptQuestion.createMany({
          data: versionIds.map((questionVersionId, index) => ({
            attempt_id: created.id,
            question_version_id: questionVersionId,
            position: index + 1,
          })),
        })
        return created
      })
      .catch((error: unknown) => {
        if (paidFailure) return null
        throw error
      })

    if (!attempt) {
      const messages: Record<string, string> = {
        NO_ENTITLEMENT: 'Latihan per subtopik tersedia pada paket berbayar. Beli paket terlebih dahulu.',
        QUOTA_EXHAUSTED: 'Kuota attempt paket Anda sudah habis. Perpanjang paket untuk melanjutkan latihan.',
        EXPIRED: 'Masa berlaku paket Anda sudah habis. Perpanjang paket untuk melanjutkan latihan.',
      }
      const reason = paidFailure ?? 'NO_ENTITLEMENT'
      return NextResponse.json(
        { error: messages[reason], code: `PAID_${reason}` },
        { status: 403 }
      )
    }

    return NextResponse.json({
      attempt: {
        id: attempt.id,
        status: attempt.status,
        source: attempt.source,
        question_count: attempt.question_count,
        started_at: attempt.started_at,
        ends_at: attempt.ends_at,
      },
      subtopic_code: subtopicCode,
    })
  } catch (e) {
    console.error('Start drill error:', e)
    return NextResponse.json({ error: 'Gagal memulai latihan' }, { status: 500 })
  }
}
