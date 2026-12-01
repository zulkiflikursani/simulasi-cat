import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUserId } from '@/lib/auth'
import {
  MIDTRANS_DEAD_STATUSES,
  MIDTRANS_NOT_CONFIGURED,
  createSnapTransaction,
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

function appBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim() || process.env.NEXTAUTH_URL?.trim()
  if (configured) return configured.replace(/\/+$/, '')
  return new URL(req.url).origin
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

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
    let existing = await prisma.order.findFirst({
      where: { user_id: auth.userId, plan_id: plan.id, status: 'PENDING', created_at: { gte: since } },
      orderBy: { created_at: 'desc' },
    })

    // Order PENDING bisa saja transaksinya sudah dibatalkan/kedaluwarsa di
    // Midtrans (mis. pelanggan menekan Cancel) padahal notifikasinya belum
    // sampai. Tautan Snap lama sudah mati, jadi order ditutup dan pesanan baru
    // dibuat agar pelanggan tidak terus dibawa ke halaman "transaksi dibatalkan".
    if (existing?.payment_url) {
      const live = await midtransTransactionStatus(existing.id)
      const dead = !live.known
        ? false
        : !live.exists || (live.transactionStatus !== null && MIDTRANS_DEAD_STATUSES.includes(live.transactionStatus))
      if (dead) {
        await prisma.order.updateMany({
          where: { id: existing.id, status: 'PENDING' },
          data: { status: live.known && live.transactionStatus === 'expire' ? 'EXPIRED' : 'FAILED' },
        })
        existing = null
      }
    }

    const order =
      existing ??
      (await prisma.order.create({
        data: {
          user_id: auth.userId,
          plan_id: plan.id,
          amount: plan.price,
          status: 'PENDING',
        },
      }))

    if (!existing) {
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
          { error: message, code, order: { ...order, payment_url: null }, reused: Boolean(existing) },
          { status: 503 }
        )
      }
    }

    return NextResponse.json({
      order: { ...order, payment_url: paymentUrl },
      reused: Boolean(existing),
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
