import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUserId } from '@/lib/auth'

/**
 * Buat order PENDING (PRD 7.4 langkah 3, TIER-05).
 * Order PENDING tidak memberi akses apa pun sampai pembayaran divalidasi.
 * Order PENDING yang sama dalam 24 jam dipakai ulang agar klik ganda tidak
 * membuat banyak transaksi.
 */
export async function POST(req: Request) {
  const auth = await requireUserId(req)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = (await req.json().catch(() => ({}))) as { plan_id?: string }
    if (!body.plan_id) {
      return NextResponse.json({ error: 'plan_id wajib diisi' }, { status: 400 })
    }

    const plan = await prisma.plan.findUnique({ where: { id: body.plan_id } })
    if (!plan || plan.status !== 'ACTIVE') {
      return NextResponse.json({ error: 'Paket tidak tersedia' }, { status: 404 })
    }

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const existing = await prisma.order.findFirst({
      where: { user_id: auth.userId, plan_id: plan.id, status: 'PENDING', created_at: { gte: since } },
      orderBy: { created_at: 'desc' },
    })
    if (existing) {
      return NextResponse.json({ order: existing, reused: true })
    }

    const order = await prisma.order.create({
      data: {
        user_id: auth.userId,
        plan_id: plan.id,
        amount: plan.price,
        status: 'PENDING',
      },
    })

    await prisma.auditLog.create({
      data: {
        actor_id: auth.userId,
        action: 'ORDER_CREATED',
        entity_type: 'Order',
        entity_id: order.id,
        before_after: { plan: plan.code, amount: plan.price },
      },
    })

    return NextResponse.json({ order })
  } catch (error) {
    console.error('Create order error:', error)
    return NextResponse.json({ error: 'Gagal membuat pesanan' }, { status: 500 })
  }
}

/** Riwayat pesanan pengguna (TIER-08). */
export async function GET(req: Request) {
  const auth = await requireUserId(req)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  const orders = await prisma.order.findMany({
    where: { user_id: auth.userId },
    include: {
      plan: { select: { code: true, name: true, validity_days: true, attempt_quota: true } },
      entitlements: { select: { id: true, expires_at: true, consumed_attempts: true, granted_attempts: true } },
    },
    orderBy: { created_at: 'desc' },
    take: 50,
  })

  return NextResponse.json({ orders })
}
