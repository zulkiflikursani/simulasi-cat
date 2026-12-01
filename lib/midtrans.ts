import crypto from 'crypto'

/**
 * Klien Midtrans Snap (PRD §6.3).
 * Server-only: MIDTRANS_SERVER_KEY tidak boleh pernah sampai ke browser.
 * Bila kunci belum diisi, pemanggil wajib memberi pesan yang jelas; verifikasi
 * manual admin tetap menjadi cadangan.
 */

const SANDBOX_BASE = 'https://app.sandbox.midtrans.com'
const PRODUCTION_BASE = 'https://app.midtrans.com'

export const MIDTRANS_NOT_CONFIGURED = 'MIDTRANS_NOT_CONFIGURED'

function readServerKey(): string {
  const key = process.env.MIDTRANS_SERVER_KEY?.trim()
  if (!key) throw new Error(MIDTRANS_NOT_CONFIGURED)
  return key
}

function midtransBaseUrl(): string {
  return process.env.MIDTRANS_IS_PRODUCTION === 'true' ? PRODUCTION_BASE : SANDBOX_BASE
}

export type SnapItem = {
  id: string
  name: string
  price: number
  quantity: number
}

type SnapResponse = {
  redirect_url?: string
  error_messages?: string[]
  status_message?: string
}

export async function createSnapTransaction(params: {
  orderId: string
  amount: number
  items: SnapItem[]
  customer: { email: string; name?: string | null }
  finishUrl: string
}): Promise<{ redirect_url: string }> {
  const serverKey = readServerKey()

  const body = {
    transaction_details: { order_id: params.orderId, gross_amount: params.amount },
    item_details: params.items,
    customer_details: {
      email: params.customer.email,
      ...(params.customer.name ? { first_name: params.customer.name } : {}),
    },
    callbacks: { finish: params.finishUrl },
    // Selaras dengan jendela pemakaian ulang order PENDING di /api/orders.
    expiry: { unit: 'hours', duration: 24 },
  }

  let res: Response
  try {
    res = await fetch(`${midtransBaseUrl()}/snap/v1/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
      cache: 'no-store',
    })
  } catch (error) {
    console.error('Midtrans Snap tidak dapat dihubungi:', error)
    throw new Error('MIDTRANS_UNREACHABLE')
  }

  const text = await res.text()
  let data: SnapResponse = {}
  try {
    data = JSON.parse(text) as SnapResponse
  } catch {
    // Biarkan data kosong; ditangani sebagai penolakan di bawah.
  }

  if (!res.ok || !data.redirect_url) {
    const detail = data.error_messages?.join('; ') || data.status_message || text.slice(0, 200)
    console.error('Midtrans Snap menolak transaksi:', res.status, detail)
    throw new Error('MIDTRANS_REJECTED')
  }

  return { redirect_url: data.redirect_url }
}

/**
 * Status transaksi yang sudah tidak mungkin dibayar lagi. Tautan Snap-nya tidak
 * boleh dipakai ulang.
 */
export const MIDTRANS_DEAD_STATUSES = ['cancel', 'deny', 'expire', 'failure']

/**
 * Status transaksi yang sudah ada di Midtrans untuk order ini.
 * `known: false` berarti status tidak dapat dipastikan (kunci kosong, jaringan,
 * atau kunci ditolak); pemanggil sebaiknya memakai keputusan yang tidak
 * menghapus data.
 */
export async function midtransTransactionStatus(orderId: string): Promise<
  | { known: true; exists: boolean; transactionStatus: string | null }
  | { known: false }
> {
  let serverKey: string
  try {
    serverKey = readServerKey()
  } catch {
    return { known: false }
  }

  let res: Response
  try {
    res = await fetch(`${midtransBaseUrl()}/v2/${encodeURIComponent(orderId)}/status`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`,
      },
      signal: AbortSignal.timeout(10000),
      cache: 'no-store',
    })
  } catch (error) {
    console.error('Status transaksi Midtrans tidak dapat dihubungi:', error)
    return { known: false }
  }

  if (res.status === 404) {
    return { known: true, exists: false, transactionStatus: null }
  }
  if (!res.ok) {
    console.error('Status transaksi Midtrans ditolak:', res.status, (await res.text()).slice(0, 200))
    return { known: false }
  }

  const data = (await res.json().catch(() => null)) as { transaction_status?: string } | null
  return { known: true, exists: true, transactionStatus: data?.transaction_status ?? null }
}

export type MidtransNotification = {
  order_id?: string
  status_code?: string
  gross_amount?: string
  signature_key?: string
  transaction_status?: string
  fraud_status?: string
  transaction_id?: string
}

/**
 * Kunci untuk menghitung signature_key notifikasi.
 * Sejak 28 Oktober 2026 Midtrans memakai Signature Secret Key tersendiri
 * (Settings → Access Keys); merchant lama masih memakainya sama dengan Server
 * Key, jadi Server Key dipakai sebagai cadangan bila variabelnya kosong.
 */
function signatureSecretKey(): string {
  return process.env.MIDTRANS_SIGNATURE_KEY?.trim() || readServerKey()
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a, 'utf8')
  const right = Buffer.from(b, 'utf8')
  return left.length === right.length && crypto.timingSafeEqual(left, right)
}

/**
 * signature_key = SHA512(order_id + status_code + gross_amount + SignatureSecretKey).
 * Nilai harus diambil apa adanya dari notifikasi (gross_amount mis. "49000.00").
 */
export function verifyMidtransSignature(notification: MidtransNotification): boolean {
  const received = notification.signature_key
  if (!received || !notification.order_id) return false
  const expected = crypto
    .createHash('sha512')
    .update(
      `${notification.order_id}${notification.status_code ?? ''}${notification.gross_amount ?? ''}${signatureSecretKey()}`
    )
    .digest('hex')
  return safeEqual(received, expected)
}

/** "49000.00" → 49000; null bila bukan angka. */
export function midtransAmount(grossAmount: string | undefined): number | null {
  if (!grossAmount) return null
  const value = Number(grossAmount)
  if (!Number.isFinite(value)) return null
  return Math.round(value)
}
