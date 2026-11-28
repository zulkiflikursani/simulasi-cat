import crypto from 'crypto'

/**
 * Token sesi ditandatangani server (HMAC-SHA256) agar tidak dapat ditebak.
 * Format: base64url(payloadJSON).base64url(signature)
 * Payload: { sub: userId, iat, exp }
 */

const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60 // 7 hari

function secret(): string {
  const value = process.env.SESSION_SECRET || process.env.NEXTAUTH_SECRET
  if (!value) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SESSION_SECRET belum diset')
    }
    return 'cpns-dev-session-secret-change-me'
  }
  return value
}

export function signSessionToken(userId: string, nowMs: number = Date.now()): string {
  const issuedAt = Math.floor(nowMs / 1000)
  const payload = JSON.stringify({ sub: userId, iat: issuedAt, exp: issuedAt + SESSION_TTL_SECONDS })
  const body = Buffer.from(payload, 'utf8').toString('base64url')
  const sig = crypto.createHmac('sha256', secret()).update(body).digest('base64url')
  return `${body}.${sig}`
}

export type SessionPayload = { sub: string; iat: number; exp: number }

export function verifySessionToken(token: string, nowMs: number = Date.now()): SessionPayload | null {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [body, sig] = parts
  if (!body || !sig) return null

  const expected = crypto.createHmac('sha256', secret()).update(body).digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as unknown
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof (parsed as SessionPayload).sub !== 'string' ||
      typeof (parsed as SessionPayload).exp !== 'number'
    ) {
      return null
    }
    const payload = parsed as SessionPayload
    if (payload.exp * 1000 <= nowMs) return null
    return payload
  } catch {
    return null
  }
}
