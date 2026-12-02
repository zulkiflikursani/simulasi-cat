import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { activateOrder } from '@/lib/entitlement'
import {
  MIDTRANS_NOT_CONFIGURED,
  midtransAmount,
  midtransEnvironment,
  midtransTransactionDetail,
  orderStatusForMidtrans,
  verifyMidtransSignature,
  type MidtransNotification,
} from '@/lib/midtrans'

/**
 * Webhook notifikasi Midtrans (PRD §6.3, TIER-05/06, AC-10/AC-11).
 * - Notifikasi diproses setelah statusnya tervalidasi: lewat signature_key,
 *   atau (bila kunci signature di dashboard berbeda dengan yang terpasang)
 *   lewat pembacaan ulang Core API dengan Server Key.
 * - Idempoten: notifikasi berulang tidak membuat entitlement kedua, dan order
 *   yang sudah SUCCESS tidak diturunkan oleh notifikasi terlambat.
 * - Redirect pembayaran sukses tidak dipakai; hanya webhook tervalidasi.
 */

/** Satu baris Payment per transaksi Midtrans; transaksi sama hanya diperbarui. */
function recordPayment(
  orderId: string,
  transactionId: string | undefined,
  status: string,
  payloadHash: string
) {
  if (!transactionId) {
    return prisma.payment.create({
      data: { order_id: orderId, provider: 'midtrans', status, payload_hash: payloadHash },
    })
  }
  return prisma.payment.upsert({
    where: { provider_payment_id: transactionId },
    update: { status, payload_hash: payloadHash },
    create: {
      order_id: orderId,
      provider: 'midtrans',
      provider_payment_id: transactionId,
      status,
      payload_hash: payloadHash,
    },
  })
}

export async function POST(req: Request) {
  const rawBody = await req.text()

  let body: MidtransNotification
  try {
    body = JSON.parse(rawBody) as MidtransNotification
  } catch {
    return NextResponse.json({ error: 'Payload bukan JSON' }, { status: 400 })
  }

  // Jejak ringkas untuk diagnosis dashboard (tanpa nilai signature).
  console.log('Notifikasi Midtrans masuk:', {
    order_id: body.order_id ?? null,
    transaction_status: body.transaction_status ?? null,
    status_code: body.status_code ?? null,
    gross_amount: body.gross_amount ?? null,
    ada_signature: Boolean(body.signature_key),
  })

  // Tombol "Test notification URL" di dashboard Midtrans mengirim order_id
  // dummy yang tidak pernah ada di database. Balas 2xx agar pengujian URL
  // dianggap berhasil; tidak ada data yang diubah.
  if (body.order_id?.startsWith('payment_notif_test')) {
    return NextResponse.json({ received: true, test: true })
  }

  try {
    const orderId = body.order_id
    if (!orderId) {
      return NextResponse.json({ error: 'order_id wajib diisi' }, { status: 400 })
    }

    // Nilai yang dipakai selalu yang sudah tervalidasi. Bila signature tidak
    // cocok dengan kunci terpasang, status dibaca ulang dari Core API memakai
    // Server Key: isi notifikasi tidak dipercaya, jawaban Midtrans yang dipakai.
    let verified: {
      transaction_status: string | null
      fraud_status: string | null
      gross_amount: string | null
      transaction_id: string | null
    } = {
      transaction_status: body.transaction_status ?? null,
      fraud_status: body.fraud_status ?? null,
      gross_amount: body.gross_amount ?? null,
      transaction_id: body.transaction_id ?? null,
    }

    if (!verifyMidtransSignature(body)) {
      const detail = await midtransTransactionDetail(orderId)
      if (!detail) {
        console.error('Notifikasi Midtrans tidak dapat diverifikasi:', {
          order_id: orderId,
          environment: midtransEnvironment(),
        })
        // Balas 2xx: isi notifikasi tidak dipercaya dan tidak ada data diubah.
        // Midtrans berhenti mengulang, dan notifikasi dari lingkungan lain
        // tidak memicu peringatan berulang.
        return NextResponse.json({ received: true, verified: false, reason: 'UNVERIFIED' })
      }
      verified = detail
      console.log('Notifikasi Midtrans diverifikasi lewat Core API:', {
        order_id: orderId,
        transaction_status: detail.transaction_status,
        environment: midtransEnvironment(),
      })
    }

    if (!verified.transaction_status) {
      return NextResponse.json({ error: 'transaction_status tidak tersedia' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, amount: true, status: true },
    })
    if (!order) {
      // Notifikasi sah untuk order yang tidak ada di database ini (mis. sisa
      // transaksi lingkungan lain). Balas 2xx agar Midtrans tidak mengulang
      // tanpa akhir, dan catat untuk pemeriksaan admin.
      console.warn('Notifikasi untuk order tak dikenal:', orderId)
      return NextResponse.json({ received: true, handled: false, reason: 'ORDER_NOT_FOUND' })
    }

    if (midtransAmount(verified.gross_amount ?? undefined) !== order.amount) {
      return NextResponse.json({ error: 'Nominal tidak cocok dengan order' }, { status: 409 })
    }

    const targetStatus = orderStatusForMidtrans(verified.transaction_status, verified.fraud_status)
    if (!targetStatus) {
      // refund/partial_refund dan status lain belum mengubah akses; ditangani admin.
      return NextResponse.json({ received: true, handled: false, order_status: order.status })
    }

    const payloadHash = crypto.createHash('sha256').update(rawBody).digest('hex')
    const payment = await recordPayment(order.id, verified.transaction_id ?? undefined, targetStatus, payloadHash)

    if (targetStatus === 'SUCCESS') {
      try {
        const activation = await activateOrder({
          orderId: order.id,
          actorId: null,
          reason: `webhook midtrans:${payment.id}`,
        })
        return NextResponse.json({
          received: true,
          activated: activation.status === 'ACTIVATED',
          entitlement_id: activation.entitlementId,
          order_status: 'SUCCESS',
        })
      } catch (error) {
        const code = error instanceof Error ? error.message : ''
        if (code === 'ORDER_ALREADY_PROCESSED') {
          // Notifikasi ganda yang berjalan bersamaan: transaksi lain menang.
          return NextResponse.json({ received: true, duplicate: true, activated: false })
        }
        if (code === 'ORDER_NOT_PENDING') {
          // Uang masuk untuk order yang sudah kedaluwarsa/dibatalkan. Jangan
          // aktifkan otomatis dan jangan minta Midtrans mengulang: admin
          // memutuskan lewat /admin/pembayaran.
          console.warn('Pembayaran SUCCESS untuk order non-PENDING:', order.id, order.status)
          return NextResponse.json({ received: true, activated: false, order_status: order.status })
        }
        throw error
      }
    }

    const updated = await prisma.order.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: targetStatus },
    })

    return NextResponse.json({
      received: true,
      activated: false,
      order_status: updated.count === 1 ? targetStatus : order.status,
    })
  } catch (error) {
    if (error instanceof Error && error.message === MIDTRANS_NOT_CONFIGURED) {
      return NextResponse.json(
        { error: 'Webhook Midtrans belum aktif: MIDTRANS_SERVER_KEY belum diisi' },
        { status: 503 }
      )
    }
    console.error('Webhook pembayaran error:', error)
    return NextResponse.json({ error: 'Gagal memproses webhook' }, { status: 500 })
  }
}
