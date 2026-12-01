import crypto from 'crypto'
import { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { activateOrder } from '@/lib/entitlement'
import {
  MIDTRANS_NOT_CONFIGURED,
  midtransAmount,
  verifyMidtransSignature,
  type MidtransNotification,
} from '@/lib/midtrans'

/**
 * Webhook pembayaran (PRD §6.3, TIER-05/06, AC-10/AC-11).
 * - Midtrans: signature_key = SHA512(order_id + status_code + gross_amount +
 *   SignatureSecretKey) — lihat MIDTRANS_SIGNATURE_KEY di lib/midtrans.ts.
 * - Gateway lain: HMAC-SHA256 pada body mentah (x-webhook-signature).
 * - Idempoten: payload yang sama tidak menambah entitlement dua kali.
 * - Redirect pembayaran sukses tidak dipakai; hanya webhook tervalidasi.
 */

type LegacyPayload = {
  order_id?: string
  status?: string
  provider?: string
  provider_payment_id?: string
  amount?: number
}

function verifyLegacySignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET
  if (!secret || !signature) return false
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  return compareHex(signature, expected)
}

function compareHex(received: string, expected: string): boolean {
  const a = Buffer.from(received.trim().toLowerCase(), 'utf8')
  const b = Buffer.from(expected.trim().toLowerCase(), 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

function orderStatusFor(transactionStatus: string, fraudStatus: string): string | null {
  switch (transactionStatus) {
    case 'capture':
      if (fraudStatus === 'accept') return 'SUCCESS'
      if (fraudStatus === 'deny') return 'FAILED'
      return 'PENDING'
    case 'settlement':
      return 'SUCCESS'
    case 'pending':
      return 'PENDING'
    case 'expire':
      return 'EXPIRED'
    case 'cancel':
    case 'deny':
    case 'failure':
      return 'FAILED'
    case 'refund':
    case 'partial_refund':
      return 'REFUNDED'
    default:
      return null
  }
}

function paymentStatusFor(orderStatus: string): string {
  if (orderStatus === 'SUCCESS') return 'SUCCESS'
  if (orderStatus === 'PENDING') return 'PENDING'
  if (orderStatus === 'REFUNDED') return 'REFUNDED'
  return 'FAILED'
}

async function handleMidtrans(notification: MidtransNotification, rawBody: string) {
  if (!verifyMidtransSignature(notification)) {
    return NextResponse.json({ error: 'Tanda tangan notifikasi tidak valid' }, { status: 401 })
  }

  const orderId = notification.order_id
  if (!orderId || !notification.transaction_status) {
    return NextResponse.json({ error: 'order_id dan transaction_status wajib diisi' }, { status: 400 })
  }

  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { plan: true } })
  if (!order) {
    return NextResponse.json({ error: 'Order tidak ditemukan' }, { status: 404 })
  }

  const amount = midtransAmount(notification.gross_amount)
  if (amount === null || amount !== order.amount) {
    return NextResponse.json({ error: 'Nominal tidak cocok dengan order' }, { status: 409 })
  }

  const targetStatus = orderStatusFor(notification.transaction_status, notification.fraud_status ?? '')
  if (!targetStatus) {
    return NextResponse.json({ received: true, handled: false, order_status: order.status })
  }

  const payloadHash = crypto.createHash('sha256').update(rawBody).digest('hex')
  const paymentStatus = paymentStatusFor(targetStatus)
  const providerPaymentId = notification.transaction_id ?? null
  const payment = providerPaymentId
    ? await prisma.payment.upsert({
        where: { provider_payment_id: providerPaymentId },
        update: { status: paymentStatus, payload_hash: payloadHash },
        create: {
          order_id: order.id,
          provider: 'midtrans',
          provider_payment_id: providerPaymentId,
          status: paymentStatus,
          payload_hash: payloadHash,
        },
      })
    : await prisma.payment.create({
        data: {
          order_id: order.id,
          provider: 'midtrans',
          provider_payment_id: null,
          status: paymentStatus,
          payload_hash: payloadHash,
        },
      })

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
      if (error instanceof Error && error.message === 'ORDER_ALREADY_PROCESSED') {
        return NextResponse.json({ received: true, duplicate: true, activated: false })
      }
      throw error
    }
  }

  // Order yang sudah SUCCESS tidak diturunkan oleh notifikasi terlambat.
  const updated = await prisma.order.updateMany({
    where: { id: order.id, status: 'PENDING' },
    data: { status: targetStatus },
  })

  return NextResponse.json({
    received: true,
    activated: false,
    order_status: updated.count === 1 ? targetStatus : order.status,
  })
}

async function handleLegacy(payload: LegacyPayload, rawBody: string) {
  const orderId = payload.order_id
  const provider = payload.provider || 'unknown'
  if (!orderId || !payload.status) {
    return NextResponse.json({ error: 'order_id dan status wajib diisi' }, { status: 400 })
  }

  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { plan: true } })
  if (!order) {
    return NextResponse.json({ error: 'Order tidak ditemukan' }, { status: 404 })
  }

  if (payload.amount !== undefined && payload.amount !== order.amount) {
    return NextResponse.json({ error: 'Nominal tidak cocok dengan order' }, { status: 409 })
  }

  const payloadHash = crypto.createHash('sha256').update(rawBody).digest('hex')

  if (payload.status !== 'SUCCESS') {
    await prisma.payment.create({
      data: {
        order_id: order.id,
        provider,
        provider_payment_id: payload.provider_payment_id ?? null,
        status: payload.status,
        payload_hash: payloadHash,
      },
    })
    return NextResponse.json({ received: true, activated: false, order_status: order.status })
  }

  try {
    const payment = await prisma.payment.create({
      data: {
        order_id: order.id,
        provider,
        provider_payment_id: payload.provider_payment_id ?? null,
        status: 'SUCCESS',
        payload_hash: payloadHash,
      },
    })

    // Payment sudah dicatat di atas (payload_hash sebagai kunci idempotensi);
    // activateOrder tidak membuat baris Payment kedua.
    const activation = await activateOrder({
      orderId: order.id,
      actorId: null,
      reason: `webhook ${provider}:${payment.id}`,
    })

    return NextResponse.json({
      received: true,
      activated: activation.status === 'ACTIVATED',
      entitlement_id: activation.entitlementId,
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const entitlement = await prisma.entitlement.findFirst({ where: { order_id: order.id } })
      return NextResponse.json({
        received: true,
        duplicate: true,
        activated: false,
        entitlement_id: entitlement?.id ?? null,
      })
    }
    if (error instanceof Error && error.message === 'ORDER_ALREADY_PROCESSED') {
      return NextResponse.json({ received: true, duplicate: true, activated: false })
    }
    throw error
  }
}

export async function POST(req: Request) {
  const rawBody = await req.text()

  let body: MidtransNotification & LegacyPayload
  try {
    body = JSON.parse(rawBody) as MidtransNotification & LegacyPayload
  } catch {
    return NextResponse.json({ error: 'Payload bukan JSON' }, { status: 400 })
  }

  const isMidtrans = Boolean(body.signature_key) || Boolean(body.transaction_status)

  try {
    if (isMidtrans) {
      return await handleMidtrans(body, rawBody)
    }

    if (!verifyLegacySignature(rawBody, req.headers.get('x-webhook-signature'))) {
      return NextResponse.json({ error: 'Tanda tangan webhook tidak valid' }, { status: 401 })
    }

    return await handleLegacy(body, rawBody)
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
