import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUserId } from '@/lib/auth'
import {
  MIDTRANS_NOT_CONFIGURED,
  createSnapTransaction,
  isDeadTransactionStatus,
  isSnapUrlForCurrentEnvironment,
  midtransTransactionStatus,
} from '@/lib/midtrans'

/**
 * Buat order PENDING (PRD 7.4 langkah 3, TIER-05).
 * Order PENDING tidak memberi akses apa pun sampai pembayaran divalidasi.
 * Order PENDING yang sama dalam 24 jam dipakai ulang agar klik ganda tidak
 * membuat banyak transaksi.
 *
 * Setelah order tersimpan, transaksi Midtrans Snap dibuat dan tautan
 * pembayarannya disimpan di order. Tanpa MIDTRANS_SERVER_KEY, order tetap
 * tersimpan (agar admin bisa menandai lunas) dan respons 503 menjelaskan
 * bahwa pembayaran online belum aktif.
 */

const ORDER_REUSE_MS = 24 * 60 * 60 * 1000

function appBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim() || process.env.NEXTAUTH_URL?.trim()
  if (configured) return configured.replace(/\/+$/, '')
  return new URL(req.url).origin
}

/**
 * Order PENDING yang boleh dipakai ulang untuk paket ini.
 *
 * Tautan Snap lama bisa sudah mati (mis. pelanggan menekan Cancel di Snap
 * padahal notifikasinya belum sampai). Order ditutup hanya saat Midtrans
 * memastikan transaksinya mati; bila statusnya tidak pasti, order dipakai
 * ulang apa adanya agar transaksi yang masih bisa dibayar tidak ikut tertutup.
 *
 * Pengecualian: tautan yang dibuat untuk lingkungan Midtrans lain (sandbox →
 * production) selalu ditutup, karena Midtrans tidak bisa memverifikasi maupun
 * membayarnya dengan kunci yang sekarang.
 *
 * Penutupan order lama dan pembuatan penggantinya dilakukan dalam satu
 * transaksi yang dikunci pada perubahan status PENDING, sehingga dua klik
 * bersamaan tidak menghasilkan dua order baru.
 */
async function reuseOrCreatePendingOrder(params: {
  userId: string
  plan: { id: string; price: number }
}): Promise<{ order: { id: string; amount: number; payment_url: string | null }; created: boolean }> {
  const openWhere = {
    user_id: params.userId,
    plan_id: params.plan.id,
    status: 'PENDING' as const,
    created_at: { gte: new Date(Date.now() - ORDER_REUSE_MS) },
  }
  const createOrder = { user_id: params.userId, plan_id: params.plan.id, amount: params.plan.price, status: 'PENDING' as const }

  const existing = await prisma.order.findFirst({ where: openWhere, orderBy: { created_at: 'desc' } })
  if (!existing) {
    return { order: await prisma.order.create({ data: createOrder }), created: true }
  }
  if (!existing.payment_url) {
    return { order: existing, created: false }
  }

  let closeStatus: 'EXPIRED' | 'FAILED'
  if (!isSnapUrlForCurrentEnvironment(existing.payment_url)) {
    closeStatus = 'EXPIRED'
  } else {
    const status = await midtransTransactionStatus(existing.id)
    if (!isDeadTransactionStatus(status)) {
      return { order: existing, created: false }
    }
    closeStatus = status === 'expire' ? 'EXPIRED' : 'FAILED'
  }

  const replacement = await prisma.$transaction(async (tx) => {
    const closed = await tx.order.updateMany({
      where: { id: existing.id, status: 'PENDING' },
      data: { status: closeStatus },
    })
    if (closed.count !== 1) return null
    return tx.order.create({ data: createOrder })
  })
  if (replacement) return { order: replacement, created: true }

  // Permintaan lain sudah menutup order ini sekaligus membuat penggantinya.
  const raced = await prisma.order.findFirst({ where: openWhere, orderBy: { created_at: 'desc' } })
  return { order: raced ?? existing, created: false }
}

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

    const { order, created } = await reuseOrCreatePendingOrder({
      userId: auth.userId,
      plan: { id: plan.id, price: plan.price },
    })

    if (created) {
      await prisma.auditLog.create({
        data: {
          actor_id: auth.userId,
          action: 'ORDER_CREATED',
          entity_type: 'Order',
          entity_id: order.id,
          before_after: { plan: plan.code, amount: plan.price },
        },
      })
    }

    let paymentUrl = order.payment_url
    if (!paymentUrl) {
      try {
        const user = await prisma.user.findUnique({
          where: { id: auth.userId },
          select: { email: true, name: true },
        })
        const snap = await createSnapTransaction({
          orderId: order.id,
          amount: order.amount,
          items: [{ id: plan.code, name: plan.name, price: order.amount, quantity: 1 }],
          customer: { email: user?.email ?? '', name: user?.name ?? null },
          finishUrl: `${appBaseUrl(req)}/pembayaran/selesai`,
        })
        paymentUrl = snap.redirect_url
        await prisma.order.update({ where: { id: order.id }, data: { payment_url: paymentUrl } })
      } catch (error) {
        const code = error instanceof Error ? error.message : 'MIDTRANS_ERROR'
        const message =
          code === MIDTRANS_NOT_CONFIGURED
            ? 'Pembayaran online belum aktif: MIDTRANS_SERVER_KEY belum diisi. Pesanan tersimpan dan admin dapat memverifikasi pembayaran secara manual.'
            : 'Gagal membuat transaksi pembayaran. Pesanan tersimpan; coba lagi beberapa saat atau hubungi admin untuk verifikasi manual.'
        return NextResponse.json(
          { error: message, code, order: { ...order, payment_url: null }, reused: !created },
          { status: 503 }
        )
      }
    }

    return NextResponse.json({
      order: { ...order, payment_url: paymentUrl },
      reused: !created,
    })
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
