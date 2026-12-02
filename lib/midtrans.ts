import crypto from 'crypto'

/**
 * Klien Midtrans Snap (PRD §6.3).
 * Server-only: MIDTRANS_SERVER_KEY tidak boleh pernah sampai ke browser.
 * Bila kunci belum diisi, pemanggil wajib memberi pesan yang jelas; verifikasi
 * manual admin tetap menjadi cadangan.
 */

// Snap (pembuatan tautan bayar) dan Core API (cek status) memakai host berbeda.
const SANDBOX_SNAP = 'https://app.sandbox.midtrans.com'
const PRODUCTION_SNAP = 'https://app.midtrans.com'
const SANDBOX_API = 'https://api.sandbox.midtrans.com'
const PRODUCTION_API = 'https://api.midtrans.com'

export const MIDTRANS_NOT_CONFIGURED = 'MIDTRANS_NOT_CONFIGURED'

function readServerKey(): string {
  const key = process.env.MIDTRANS_SERVER_KEY?.trim()
  if (!key) throw new Error(MIDTRANS_NOT_CONFIGURED)
  return key
}

function isProduction(): boolean {
  const value = process.env.MIDTRANS_IS_PRODUCTION?.trim().toLowerCase()
  return value === 'true' || value === '1' || value === 'yes' || value === 'production'
}

function snapBaseUrl(): string {
  return isProduction() ? PRODUCTION_SNAP : SANDBOX_SNAP
}

function apiBaseUrl(): string {
  return isProduction() ? PRODUCTION_API : SANDBOX_API
}

/**
 * Apakah tautan Snap tersimpan dibuat untuk lingkungan Midtrans yang sekarang
 * aktif. Setelah kunci dipindah sandbox → production, tautan lama tidak bisa
 * diverifikasi maupun dibayar dengan kunci sekarang sehingga tidak boleh
 * dipakai ulang.
 */
export function isSnapUrlForCurrentEnvironment(url: string | null): boolean {
  if (!url) return false
  try {
    return new URL(url).hostname === new URL(snapBaseUrl()).hostname
  } catch {
    return false
  }
}

/** Lingkungan Midtrans yang sedang aktif; aman untuk log dan tampilan admin. */
export function midtransEnvironment(): 'production' | 'sandbox' {
  return isProduction() ? 'production' : 'sandbox'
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
    res = await fetch(`${snapBaseUrl()}/snap/v1/transactions`, {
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
 * Status transaksi yang sudah tidak mungkin dibayar lagi; tautan Snap-nya mati.
 */
const DEAD_STATUSES = new Set(['cancel', 'deny', 'expire', 'failure'])

export function isDeadTransactionStatus(status: string | null | undefined): boolean {
  return status ? DEAD_STATUSES.has(status) : false
}

/**
 * Status transaksi Midtrans untuk order ini, atau `null` bila tidak dapat
 * dipastikan (kunci kosong/ditolak, jaringan, atau transaksi tidak ditemukan).
 * Pemanggil tidak boleh mengubah data order saat hasilnya `null`: transaksinya
 * bisa saja masih hidup dan sedang dibayar.
 */
export type MidtransTransactionDetail = {
  transaction_status: string | null
  fraud_status: string | null
  gross_amount: string | null
  status_code: string | null
  transaction_id: string | null
}

export async function midtransTransactionDetail(
  orderId: string
): Promise<MidtransTransactionDetail | null> {
  let serverKey: string
  try {
    serverKey = readServerKey()
  } catch {
    return null
  }

  let res: Response
  try {
    res = await fetch(`${apiBaseUrl()}/v2/${encodeURIComponent(orderId)}/status`, {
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
    return null
  }

  // 404 juga muncul saat kunci/lingkungan tidak cocok, bukan hanya saat
  // transaksi tidak ada, jadi 404 tidak dianggap transaksi mati.
  if (!res.ok) {
    console.error('Status transaksi Midtrans tidak dapat dipastikan:', res.status, (await res.text()).slice(0, 200))
    return null
  }

  const data = (await res.json().catch(() => null)) as Partial<MidtransTransactionDetail> | null
  if (!data || typeof data.transaction_status !== 'string') return null

  return {
    transaction_status: data.transaction_status,
    fraud_status: typeof data.fraud_status === 'string' ? data.fraud_status : null,
    gross_amount: typeof data.gross_amount === 'string' ? data.gross_amount : null,
    status_code: typeof data.status_code === 'string' ? data.status_code : null,
    transaction_id: typeof data.transaction_id === 'string' ? data.transaction_id : null,
  }
}

/**
 * Status transaksi Midtrans untuk order ini, atau `null` bila tidak dapat
 * dipastikan (kunci kosong/ditolak, jaringan, atau transaksi tidak ditemukan).
 * Pemanggil tidak boleh mengubah data order saat hasilnya `null`: transaksinya
 * bisa saja masih hidup dan sedang dibayar.
 */
export async function midtransTransactionStatus(orderId: string): Promise<string | null> {
  const detail = await midtransTransactionDetail(orderId)
  return detail?.transaction_status ?? null
}

export type MidtransOrderStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'EXPIRED'

/**
 * Padanan status transaksi Midtrans ke status order. `null` berarti status
 * belum mengubah akses (mis. refund) dan ditangani admin.
 */
export function orderStatusForMidtrans(
  transactionStatus: string | null | undefined,
  fraudStatus?: string | null
): MidtransOrderStatus | null {
  switch (transactionStatus) {
    case 'settlement':
      return 'SUCCESS'
    case 'capture':
      // Kartu kredit: capture baru lunas setelah fraud check menerima.
      if (fraudStatus === 'accept') return 'SUCCESS'
      if (fraudStatus === 'deny') return 'FAILED'
      return 'PENDING'
    case 'pending':
      return 'PENDING'
    case 'expire':
      return 'EXPIRED'
    case 'cancel':
    case 'deny':
    case 'failure':
      return 'FAILED'
    default:
      return null
  }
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
 * Kunci yang mungkin dipakai Midtrans untuk menandatangani notifikasi.
 * Sejak 28 Oktober 2026 tersedia Signature Secret Key tersendiri di
 * Settings → Access Keys, sedangkan merchant lama masih memakai Server Key.
 * Keduanya dicoba agar akun dengan salah satu pengaturan tetap tervalidasi;
 * keduanya sama-sama rahasia server.
 */
function signatureSecrets(): { key: string; source: string }[] {
  const secrets: { key: string; source: string }[] = []
  const signatureKey = process.env.MIDTRANS_SIGNATURE_KEY?.trim()
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim()
  if (signatureKey) secrets.push({ key: signatureKey, source: 'signature_key' })
  if (serverKey && serverKey !== signatureKey) secrets.push({ key: serverKey, source: 'server_key' })
  return secrets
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

  const secrets = signatureSecrets()
  // Tanpa kunci sama sekali, biarkan pemanggil melaporkan webhook belum aktif.
  if (secrets.length === 0) readServerKey()

  const payload = `${notification.order_id}${notification.status_code ?? ''}${notification.gross_amount ?? ''}`
  for (const secret of secrets) {
    const expected = crypto.createHash('sha512').update(`${payload}${secret.key}`).digest('hex')
    if (safeEqual(received, expected)) return true
  }

  console.error('Signature notifikasi Midtrans tidak cocok dengan kunci yang terpasang', {
    production: isProduction(),
    ada_signature_key: Boolean(process.env.MIDTRANS_SIGNATURE_KEY?.trim()),
    ada_server_key: Boolean(process.env.MIDTRANS_SERVER_KEY?.trim()),
    order_id: notification.order_id,
  })
  return false
}

/** "49000.00" → 49000; null bila bukan angka. */
export function midtransAmount(grossAmount: string | undefined): number | null {
  if (!grossAmount) return null
  const value = Number(grossAmount)
  if (!Number.isFinite(value)) return null
  return Math.round(value)
}
