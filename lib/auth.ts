import { prisma } from './prisma'
import { verifySessionToken } from './session'

/**
 * Autentikasi berbasis token sesi bertanda tangan (HMAC-SHA256).
 * Tidak ada lagi fallback "dev mode" tanpa token: setiap endpoint pengguna wajib
 * membawa `Authorization: Bearer <token>` yang valid.
 */

export type AuthResult =
  | { state: 'none' } // tidak ada header Authorization
  | { state: 'invalid' } // token tidak valid, kedaluwarsa, atau akun diblokir
  | { state: 'ok'; userId: string }

export async function getAuthResult(req: Request): Promise<AuthResult> {
  const header = req.headers.get('authorization') || ''
  if (!header.trim()) return { state: 'none' }

  const token = header.replace(/^Bearer\s+/i, '').trim()
  const payload = verifySessionToken(token)
  if (!payload) return { state: 'invalid' }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, status: true },
  })
  if (!user || user.status === 'BLOCKED') return { state: 'invalid' }
  return { state: 'ok', userId: user.id }
}

export async function getAuthedUserId(req: Request): Promise<string | null> {
  const result = await getAuthResult(req)
  return result.state === 'ok' ? result.userId : null
}

/** Wajib login. Dipakai route yang tidak menerima userId dari body. */
export async function requireUserId(
  req: Request
): Promise<{ ok: true; userId: string } | { ok: false; status: number; error: string }> {
  const auth = await getAuthResult(req)
  if (auth.state === 'ok') return { ok: true, userId: auth.userId }
  if (auth.state === 'none') {
    return { ok: false, status: 401, error: 'Autentikasi diperlukan' }
  }
  return { ok: false, status: 401, error: 'Sesi tidak valid atau sudah berakhir' }
}

/**
 * userId untuk endpoint yang masih menerima userId dari request.
 * Token tetap wajib; userId pada request hanya boleh sama dengan pemilik token.
 */
export async function resolveUserId(
  req: Request,
  requestedUserId?: string | null
): Promise<{ ok: true; userId: string } | { ok: false; status: number; error: string }> {
  const required = await requireUserId(req)
  if (!required.ok) return required
  if (requestedUserId && requestedUserId !== required.userId) {
    return { ok: false, status: 403, error: 'Token tidak cocok dengan userId' }
  }
  return { ok: true, userId: required.userId }
}

/** Cek kepemilikan attempt: 401 tanpa sesi valid, 403 bukan pemilik, 404 tidak ada. */
export async function checkAttemptOwnership(
  req: Request,
  attemptId: string
): Promise<{ ok: true; userId: string } | { ok: false; status: number; error: string }> {
  const required = await requireUserId(req)
  if (!required.ok) return required

  const attempt = await prisma.attempt.findUnique({
    where: { id: attemptId },
    select: { user_id: true },
  })
  if (!attempt) return { ok: false, status: 404, error: 'Attempt tidak ditemukan' }
  if (attempt.user_id !== required.userId) {
    return { ok: false, status: 403, error: 'Tidak berwenang atas attempt ini' }
  }
  return { ok: true, userId: required.userId }
}
