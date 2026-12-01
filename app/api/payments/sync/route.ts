import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUserId } from '@/lib/auth'
import { activateOrder } from '@/lib/entitlement'
import {
  midtransAmount,
  midtransTransactionDetail,
  orderStatusForMidtrans,
} from '@/lib/midtrans'

/**
 * Rekonsiliasi status order dengan Midtrans (PRD §6.3, AC-10).
 *
 * Dipakai halaman status pembayaran saat notifikasi webhook belum sampai.
 * Sumber kebenaran tetap server Midtrans: parameter redirect di browser hanya
 * memicu pemeriksaan, tidak pernah dipakai untuk mengaktifkan akses.
 * Hanya order milik pengguna yang login yang dapat diperiksa.
 */
export async function POST(req: Request) {
  const auth = await requireUserId(req)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  const body = (await req.json().catch(() => ({}))) as { order_id?: string }
  const orderId = body.order_id?.trim()
  if (!orderId) {
    return NextResponse.json({ error: 'order_id wajib diisi' }, { status: 400 })
  }

  try {
    const order = await prisma.order.findFirst({
      where: { id: orderId, user_id: auth.userId },
      select: { id: true, amount: true, status: true },
    })
    if (!order) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 })
    }
    if (order.status !== 'PENDING') {
      return NextResponse.json({ order_status: order.status, synced: false })
    }

    const detail = await midtransTransactionDetail(order.id)
    if (!detail) {
      return NextResponse.json({ order_status: order.status, synced: false, reason: 'MIDTRANS_UNKNOWN' })
    }

    const amount = midtransAmount(detail.gross_amount ?? undefined)
    if (amount === null || amount !== order.amount) {
      console.warn('Nominal transaksi Midtrans tidak cocok:', order.id, detail.gross_amount, order.amount)
      return NextResponse.json(
        { order_status: order.status, synced: false, reason: 'AMOUNT_MISMATCH' },
        { status: 409 }
      )
    }

    const target = orderStatusForMidtrans(detail.transaction_status, detail.fraud_status)
    if (!target || target === 'PENDING') {
      return NextResponse.json({ order_status: order.status, synced: false, reason: 'STILL_PENDING' })
    }

    if (target === 'SUCCESS') {
      try {
        const activation = await activateOrder({
          orderId: order.id,
          actorId: null,
          reason: 'sinkron status midtrans',
          provider: 'midtrans',
          providerPaymentId: detail.transaction_id,
        })
        return NextResponse.json({
          order_status: 'SUCCESS',
          synced: true,
          activated: activation.status === 'ACTIVATED',
          entitlement_id: activation.entitlementId,
        })
      } catch (error) {
        // Balapan dengan webhook: status order sudah berubah di transaksi lain.
        const fresh = await prisma.order.findUnique({
          where: { id: order.id },
          select: { status: true },
        })
        if (fresh && fresh.status !== 'PENDING') {
          return NextResponse.json({ order_status: fresh.status, synced: false })
        }
        throw error
      }
    }

    const updated = await prisma.order.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: target },
    })

    return NextResponse.json({
      order_status: updated.count === 1 ? target : order.status,
      synced: updated.count === 1,
    })
  } catch (error) {
    console.error('Sinkron status pembayaran error:', error)
    return NextResponse.json({ error: 'Gagal menyinkronkan status pembayaran' }, { status: 500 })
  }
}
