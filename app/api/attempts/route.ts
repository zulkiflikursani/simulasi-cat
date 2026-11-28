import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveUserId } from '@/lib/auth'
import { ensureDeviceForRequest } from '@/lib/device'
import { finalizeAttempt } from '@/lib/exam'
import { listPaidQuotas, reservePaidAttempt, summarizePaidQuotas } from '@/lib/entitlement'

const FREE_QUESTION_COUNT = 10

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const auth = await resolveUserId(req, searchParams.get('userId'))
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }
    const userId = auth.userId

    const [attempts, grant, paidQuotas] = await Promise.all([
      prisma.attempt.findMany({
        where: { user_id: userId },
        include: {
          package: { select: { code: true, title: true } },
          results: { select: { total_score: true } },
        },
        orderBy: { started_at: 'desc' },
      }),
      prisma.userFreeGrant.findUnique({ where: { user_id: userId } }),
      listPaidQuotas(userId),
    ])

    const remaining = grant ? Math.max(0, grant.granted_attempts - grant.consumed_attempts) : 0

    return NextResponse.json({
      attempts: attempts.map((a) => ({
        id: a.id,
        package_code: a.package?.code,
        package_title: a.package?.title,
        source: a.source,
        status: a.status,
        score: a.results?.total_score ?? null,
        started_at: a.started_at,
        ends_at: a.ends_at,
      })),
      quota: {
        granted: grant?.granted_attempts ?? 0,
        consumed: grant?.consumed_attempts ?? 0,
        remaining,
      },
      paid: summarizePaidQuotas(paidQuotas),
    })
  } catch (e) {
    console.error('List attempts error:', e)
    return NextResponse.json({ error: 'Gagal memuat riwayat' }, { status: 500 })
  }
}

/**
 * Mulai attempt (FREE atau PAID):
 * - perangkat harus terikat (DEV-03),
 * - attempt yang masih berjalan dilanjutkan, bukan dibuat baru (FREE-07),
 * - kuota dipesan atomik sebelum attempt dibuat (AC-04),
 * - FREE: tepat 10 soal; PAID: sesuai jumlah soal paket dan memakai entitlement aktif.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      userId?: string
      packageId?: string
      source?: string
    }
    const { packageId } = body
    const source = body.source === 'PAID' ? 'PAID' : 'FREE'

    const auth = await resolveUserId(req, body.userId)
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }
    const userId = auth.userId

    if (!packageId) {
      return NextResponse.json({ error: 'packageId wajib diisi' }, { status: 400 })
    }

    const deviceGuard = await ensureDeviceForRequest(req, userId)
    if (!deviceGuard.ok) {
      return NextResponse.json(
        { error: deviceGuard.error, code: deviceGuard.code },
        { status: deviceGuard.status }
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

    const pkg = await prisma.package.findUnique({ where: { id: packageId } })
    if (!pkg || pkg.status !== 'ACTIVE') {
      return NextResponse.json({ error: 'Paket tidak tersedia' }, { status: 404 })
    }

    const packageQuestions = await prisma.packageQuestion.findMany({
      where: { package_id: pkg.id },
      include: {
        question_version: {
          include: { options: { orderBy: { label: 'asc' } }, question: true },
        },
      },
      orderBy: { position: 'asc' },
    })

    const needed =
      source === 'FREE' ? Math.min(FREE_QUESTION_COUNT, pkg.question_count || FREE_QUESTION_COUNT) : pkg.question_count
    const chosen = packageQuestions.slice(0, needed)
    if (chosen.length < needed) {
      return NextResponse.json(
        {
          error:
            source === 'FREE'
              ? 'Paket belum siap: soal aktif kurang dari 10'
              : `Paket belum siap: tersedia ${chosen.length} dari ${needed} soal`,
          code: 'PACKAGE_NOT_READY',
        },
        { status: 409 }
      )
    }

    const now = new Date()
    const endsAt = new Date(now.getTime() + pkg.duration_seconds * 1000)

    if (source === 'FREE') {
      const grant = await prisma.userFreeGrant.findUnique({ where: { user_id: userId } })
      if (!grant || grant.consumed_attempts >= grant.granted_attempts) {
        return NextResponse.json(
          { error: 'Kuota gratis telah habis', code: 'FREE_QUOTA_EXHAUSTED' },
          { status: 403 }
        )
      }

      let quotaExhausted = false
      const attempt = await prisma
        .$transaction(async (tx) => {
          const reserved = await tx.userFreeGrant.updateMany({
            where: {
              user_id: userId,
              consumed_attempts: grant.consumed_attempts,
              granted_attempts: { gt: grant.consumed_attempts },
            },
            data: { consumed_attempts: grant.consumed_attempts + 1 },
          })
          if (reserved.count !== 1) {
            quotaExhausted = true
            throw new Error('QUOTA_EXHAUSTED')
          }

          const created = await tx.attempt.create({
            data: {
              user_id: userId,
              package_version_id: pkg.id,
              source: 'FREE',
              status: 'STARTED',
              question_count: chosen.length,
              started_at: now,
              ends_at: endsAt,
            },
          })
          await tx.attemptQuestion.createMany({
            data: chosen.map((pq) => ({
              attempt_id: created.id,
              question_version_id: pq.question_version_id,
              position: pq.position,
            })),
          })
          return created
        })
        .catch((error: unknown) => {
          if (quotaExhausted) return null
          throw error
        })

      if (!attempt) {
        return NextResponse.json(
          { error: 'Kuota gratis telah habis', code: 'FREE_QUOTA_EXHAUSTED' },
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
        questions: serializeQuestions(chosen),
      })
    }

    // PAID: konsumsi entitlement di transaksi yang sama dengan pembuatan attempt.
    let paidFailure: 'NO_ENTITLEMENT' | 'QUOTA_EXHAUSTED' | 'EXPIRED' | null = null
    const paidAttempt = await prisma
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
            package_version_id: pkg.id,
            source: 'PAID',
            status: 'STARTED',
            question_count: chosen.length,
            started_at: now,
            ends_at: endsAt,
          },
        })
        await tx.attemptQuestion.createMany({
          data: chosen.map((pq) => ({
            attempt_id: created.id,
            question_version_id: pq.question_version_id,
            position: pq.position,
          })),
        })
        return created
      })
      .catch((error: unknown) => {
        if (paidFailure) return null
        throw error
      })

    if (!paidAttempt) {
      const messages: Record<string, string> = {
        NO_ENTITLEMENT: 'Belum ada paket berbayar aktif. Beli paket terlebih dahulu.',
        QUOTA_EXHAUSTED: 'Kuota attempt paket berbayar sudah habis. Perpanjang paket Anda.',
        EXPIRED: 'Masa berlaku paket berbayar sudah habis. Perpanjang paket Anda.',
      }
      return NextResponse.json(
        {
          error: messages[paidFailure ?? 'NO_ENTITLEMENT'],
          code: `PAID_${paidFailure ?? 'NO_ENTITLEMENT'}`,
        },
        { status: 403 }
      )
    }

    return NextResponse.json({
      attempt: {
        id: paidAttempt.id,
        status: paidAttempt.status,
        source: paidAttempt.source,
        question_count: paidAttempt.question_count,
        started_at: paidAttempt.started_at,
        ends_at: paidAttempt.ends_at,
      },
      questions: serializeQuestions(chosen),
    })
  } catch (e) {
    console.error('Start attempt error:', e)
    return NextResponse.json({ error: 'Gagal memulai attempt' }, { status: 500 })
  }
}

type ChosenQuestion = {
  question_version: {
    id: string
    stem: string
    options: Array<{ id: string; label: string; text: string }>
  }
  position: number
}

function serializeQuestions(chosen: ChosenQuestion[]) {
  return chosen.map((pq) => ({
    id: pq.question_version.id,
    stem: pq.question_version.stem,
    options: pq.question_version.options.map((o) => ({
      id: o.id,
      label: o.label,
      text: o.text,
    })),
    position: pq.position,
  }))
}
