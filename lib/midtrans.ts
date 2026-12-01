import crypto from 'crypto'

/**
 * Klien Midtrans Snap (PRD §6.3).
 * Server-only: MIDTRANS_SERVER_KEY tidak boleh pernah sampai ke browser.
 * Selama kunci belum diisi, isMidtransConfigured() false dan pemanggil wajib
 * memberi pesan yang jelas; verifikasi manual admin tetap menjadi cadangan.
 */

const SANDBOX_BASE = 'https://app.sandbox.midtrans.com'
const PRODUCTION_BASE = 'https://app.midtrans.com'

export const MIDTRANS_NOT_CONFIGURED = 'MIDTRANS_NOT_CONFIGURED'

export function isMidtransConfigured(): boolean {
  return Boolean(process.env.MIDTRANS_SERVER_KEY?.trim())
}

function readServerKey(): string {
  const key = process.env.MIDTRANS_SERVER_KEY?.trim()
  if (!key) throw new Error(MIDTRANS_NOT_CONFIGURED)
  return key
}

export function midtransBaseUrl(): string {
  return process.env.MIDTRANS_IS_PRODUCTION === 'true' ? PRODUCTION_BASE : SANDBOX_BASE
}

export type SnapItem = {
  id: string
  name: string
  price: number
  quantity: number
}

export type SnapTransaction = {
  token: string
  redirect_url: string
}

type SnapResponse = {
  token?: string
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
  expiresInHours?: number
}): Promise<SnapTransaction> {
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
    expiry: { unit: 'hours', duration: params.expiresInHours ?? 24 },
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

  if (!res.ok || !data.token || !data.redirect_url) {
    const detail = data.error_messages?.join('; ') || data.status_message || text.slice(0, 200)
    console.error('Midtrans Snap menolak transaksi:', res.status, detail)
    throw new Error('MIDTRANS_REJECTED')
  }

  return { token: data.token, redirect_url: data.redirect_url }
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

function sameSignature(received: string, expected: string): boolean {
  const left = Buffer.from(received.trim().toLowerCase(), 'utf8')
  const right = Buffer.from(expected.trim().toLowerCase(), 'utf8')
  if (left.length !== right.length) return false
  return crypto.timingSafeEqual(left, right)
}

/**
 * Kunci untuk memverifikasi signature_key notifikasi.
 * Sejak 28 Oktober 2026 Midtrans memakai Signature Secret Key yang terpisah dari
 * Server Key (Settings → Access Keys → Signature Secret Key). Boleh diisi lebih
 * dari satu nilai dipisah koma agar rotasi kunci tetap menerima notifikasi lama.
 * Bila belum diisi, jatuh ke MIDTRANS_SERVER_KEY (perilaku merchant lama, yang
 * Signature Secret Key-nya masih sama dengan Server Key).
 */
function readSignatureKeys(): string[] {
  const raw = process.env.MIDTRANS_SIGNATURE_KEY?.trim()
  const keys = raw ? raw.split(',').map((key) => key.trim()).filter(Boolean) : []
  if (keys.length > 0) return keys
  return [readServerKey()]
}

/**
 * signature_key = SHA512(order_id + status_code + gross_amount + SignatureSecretKey).
 * Nilai harus diambil apa adanya dari notifikasi (gross_amount mis. "49000.00").
 */
export function verifyMidtransSignature(notification: MidtransNotification): boolean {
  const received = notification.signature_key
  if (!received) return false
  const raw = [
    notification.order_id ?? '',
    notification.status_code ?? '',
    notification.gross_amount ?? '',
  ].join('')
  return readSignatureKeys().some((key) => {
    const expected = crypto.createHash('sha512').update(raw + key).digest('hex')
    return sameSignature(received, expected)
  })
}

/** "49000.00" → 49000; null bila bukan angka. */
export function midtransAmount(grossAmount: string | undefined): number | null {
  if (!grossAmount) return null
  const value = Number(grossAmount)
  if (!Number.isFinite(value)) return null
  return Math.round(value)
}
