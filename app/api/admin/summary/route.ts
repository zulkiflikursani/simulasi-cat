import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin'

export async function GET(req: Request) {
  try {
    const guard = await requireAdmin(req)
    if (!guard.ok) {
      return NextResponse.json({ error: guard.error }, { status: guard.status })
    }

    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const [users, questions, activeQuestions, packages, activePackages, attempts, attempts7d, deviceSwitches, recent] =
      await Promise.all([
        prisma.user.count(),
        prisma.question.count(),
        prisma.question.count({ where: { status: 'ACTIVE' } }),
        prisma.package.count(),
        prisma.package.count({ where: { status: 'ACTIVE' } }),
        prisma.attempt.count(),
        prisma.attempt.count({ where: { started_at: { gte: since } } }),
        prisma.deviceEvent.count({ where: { event_type: 'SWITCH_COMPLETED', created_at: { gte: since } } }),
        prisma.attempt.findMany({
          take: 10,
          orderBy: { started_at: 'desc' },
          select: {
            id: true,
            status: true,
            score: true,
            source: true,
            started_at: true,
            user: { select: { email: true } },
            package: { select: { code: true } },
          },
        }),
      ])

    return NextResponse.json({
      stats: {
        users,
        questions,
        active_questions: activeQuestions,
        packages,
        active_packages: activePackages,
        attempts,
        attempts_7d: attempts7d,
        device_switches_7d: deviceSwitches,
      },
      recent_attempts: recent,
    })
  } catch (e) {
    console.error('Admin summary error:', e)
    return NextResponse.json({ error: 'Gagal memuat ringkasan' }, { status: 500 })
  }
}
