import crypto from 'crypto'
import { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { activateOrder } from '@/lib/entitlement'

/**
 * Webhook pembayaran (PRD §6.3, TIER-05/06, AC-10/AC-11).
 * - Wajib tanda tangan HMAC-SHA256 pada body mentah (x-webhook-signature).
 * - Idempoten: payload yang sama tidak menambah entitlement dua kali.
 * - Redirect pembayaran sukses tidak dipakai; hanya webhook tervalidasi.
 */

function verifySignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET
  if (!secret || !signature) return false
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  const a = Buffer.from(signature.trim().toLowerCase())
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

type WebhookPayload = {
  order_id?: string
  status?: string
  provider?: string
  provider_payment_id?: string
  amount?: number
}

export async function POST(req: Request) {
  const rawBody = await req.text()
  if (!verifySignature(rawBody, req.headers.get('x-webhook-signature'))) {
    return NextResponse.json({ error: 'Tanda tangan webhook tidak valid' }, { status: 401 })
  }

  let payload: WebhookPayload
  try {
    payload = JSON.parse(rawBody) as WebhookPayload
  } catch {
    return NextResponse.json({ error: 'Payload bukan JSON' }, { status: 400 })
  }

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

  if (payload.status !== 'SUCCESS') {
    await prisma.payment.create({
      data: {
        order_id: order.id,
        provider,
        provider_payment_id: payload.provider_payment_id ?? null,
        status: payload.status,
        payload_hash: crypto.createHash('sha256').update(rawBody).digest('hex'),
      },
    })
    return NextResponse.json({ received: true, activated: false, order_status: order.status })
  }

  const payloadHash = crypto.createHash('sha256').update(rawBody).digest('hex')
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
      // Webhook duplikat: sudah diproses sebelumnya.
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
    console.error('Webhook activation error:', error)
    return NextResponse.json({ error: 'Gagal memproses webhook' }, { status: 500 })
  }
}
