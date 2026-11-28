import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin'
import { activateOrder, grantEntitlementManual } from '@/lib/entitlement'

/** Rekonsiliasi pembayaran dan pemberian entitlement (ADM-04/ADM-06). */
export async function GET(req: Request) {
  const guard = await requireAdmin(req)
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status })
  }

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') ?? ''
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const pageSize = 25

  const where = status ? { status } : {}

  try {
    const [orders, total, pending, success, entitlements, plans] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: { select: { email: true, name: true } },
          plan: { select: { code: true, name: true, price: true } },
          payments: { select: { provider: true, status: true, provider_payment_id: true } },
          entitlements: { select: { id: true, expires_at: true, granted_attempts: true, consumed_attempts: true } },
        },
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.order.count({ where }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.count({ where: { status: 'SUCCESS' } }),
      prisma.entitlement.count({ where: { status: 'ACTIVE', expires_at: { gt: new Date() } } }),
      prisma.plan.findMany({
        where: { status: 'ACTIVE' },
        select: { id: true, code: true, name: true, price: true, validity_days: true, attempt_quota: true },
        orderBy: { price: 'asc' },
      }),
    ])

    return NextResponse.json({
      orders,
      total,
      page,
      page_size: pageSize,
      stats: { pending, success, active_entitlements: entitlements },
      plans,
    })
  } catch (error) {
    console.error('Admin payments error:', error)
    return NextResponse.json({ error: 'Gagal memuat pembayaran' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  const guard = await requireAdmin(req)
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status })
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      action?: string
      order_id?: string
      user_id?: string
      plan_id?: string
      reason?: string
    }
    const reason = (body.reason ?? '').trim()
    if (reason.length < 5) {
      return NextResponse.json(
        { error: 'Alasan wajib diisi minimal 5 karakter', code: 'REASON_REQUIRED' },
        { status: 400 }
      )
    }

    if (body.action === 'MARK_PAID') {
      if (!body.order_id) {
        return NextResponse.json({ error: 'order_id wajib diisi' }, { status: 400 })
      }
      const result = await activateOrder({
        orderId: body.order_id,
        actorId: guard.userId,
        reason,
      })
      return NextResponse.json({ ok: true, activation: result })
    }

    if (body.action === 'GRANT') {
      if (!body.user_id || !body.plan_id) {
        return NextResponse.json({ error: 'user_id dan plan_id wajib diisi' }, { status: 400 })
      }
      const result = await grantEntitlementManual({
        userId: body.user_id,
        planId: body.plan_id,
        actorId: guard.userId,
        reason,
      })
      return NextResponse.json({ ok: true, entitlement: result })
    }

    return NextResponse.json({ error: 'Action tidak dikenal' }, { status: 400 })
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'ORDER_NOT_FOUND' || error.message === 'PLAN_NOT_FOUND') {
        return NextResponse.json({ error: 'Data tidak ditemukan' }, { status: 404 })
      }
      if (error.message === 'ORDER_NOT_PENDING') {
        return NextResponse.json(
          { error: 'Order bukan PENDING; tidak ada entitling baru yang dibuat', code: 'ORDER_NOT_PENDING' },
          { status: 409 }
        )
      }
      if (error.message === 'ORDER_ALREADY_PROCESSED') {
        return NextResponse.json({ error: 'Order sudah diproses', code: 'ORDER_ALREADY_PROCESSED' }, { status: 409 })
      }
    }
    console.error('Admin payments patch error:', error)
    return NextResponse.json({ error: 'Gagal memproses pembayaran' }, { status: 500 })
  }
}
