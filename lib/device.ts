import crypto from 'crypto'
import type { Device, DeviceBinding } from '@prisma/client'
import { prisma } from './prisma'

/**
 * Aturan perangkat (PRD DEV-01..12).
 * - Identitas utama: token acak yang diterbitkan server, disimpan sebagai HMAC.
 * - Satu binding ACTIVE per akun; peralihan hanya setelah verifikasi OTP.
 * - Semua peristiwa perangkat dicatat di DeviceEvent + AuditLog.
 */

const SWITCH_COOLDOWN_HOURS = 24
const SWITCH_LIMIT_PER_30_DAYS = 3

function secret(): string {
  return process.env.SESSION_SECRET || process.env.NEXTAUTH_SECRET || 'cpns-dev-session-secret-change-me'
}

export function issueDeviceToken(): string {
  return crypto.randomBytes(32).toString('base64url')
}

export function hashDeviceToken(raw: string): string {
  return crypto.createHmac('sha256', secret()).update(raw).digest('hex')
}

export type DeviceMeta = { os?: string | null; browser?: string | null }

export async function getOrCreateDevice(rawToken: string, meta: DeviceMeta = {}): Promise<Device> {
  const tokenHash = hashDeviceToken(rawToken)
  const existing = await prisma.device.findUnique({ where: { token_hash: tokenHash } })
  if (existing) return existing
  return prisma.device.create({
    data: {
      token_hash: tokenHash,
      os: meta.os ?? null,
      browser: meta.browser ?? null,
    },
  })
}

export async function getActiveBinding(userId: string): Promise<(DeviceBinding & { device: Device }) | null> {
  return prisma.deviceBinding.findFirst({
    where: { user_id: userId, status: 'ACTIVE' },
    include: { device: true },
  })
}

export type BindOutcome =
  | { status: 'ALREADY'; bindingId: string }
  | { status: 'BOUND'; bindingId: string }
  | { status: 'CONFLICT'; bindingId: string }

/** Ikat perangkat pertama. Tidak pernah mencabut perangkat lama diam-diam. */
export async function bindFirstDevice(userId: string, deviceId: string): Promise<BindOutcome> {
  return prisma.$transaction(async (tx) => {
    const active = await tx.deviceBinding.findFirst({ where: { user_id: userId, status: 'ACTIVE' } })
    if (active) {
      return active.device_id === deviceId
        ? { status: 'ALREADY' as const, bindingId: active.id }
        : { status: 'CONFLICT' as const, bindingId: active.id }
    }
    const binding = await tx.deviceBinding.create({
      data: { user_id: userId, device_id: deviceId, status: 'ACTIVE' },
    })
    await tx.deviceEvent.create({
      data: { user_id: userId, device_id: deviceId, event_type: 'BOUND', metadata: {} },
    })
    await tx.auditLog.create({
      data: {
        action: 'DEVICE_BOUND',
        entity_type: 'DeviceBinding',
        entity_id: binding.id,
        before_after: { user_id: userId, device_id: deviceId },
      },
    })
    return { status: 'BOUND' as const, bindingId: binding.id }
  })
}

export type SwitchResult =
  | { ok: true; bindingId: string }
  | { ok: false; code: 'SWITCH_COOLDOWN' | 'SWITCH_LIMIT'; retryAfterSeconds?: number }

/** Peralihan perangkat setelah verifikasi OTP: cabut binding lama, aktifkan yang baru. */
export async function switchDevice(params: {
  userId: string
  deviceId: string
  actorId: string
  reason: string
}): Promise<SwitchResult> {
  const { userId, deviceId, actorId, reason } = params

  const lastSwitch = await prisma.deviceEvent.findFirst({
    where: { user_id: userId, event_type: 'SWITCH_COMPLETED' },
    orderBy: { created_at: 'desc' },
  })
  if (lastSwitch) {
    const elapsedMs = Date.now() - lastSwitch.created_at.getTime()
    const cooldownMs = SWITCH_COOLDOWN_HOURS * 60 * 60 * 1000
    if (elapsedMs < cooldownMs) {
      return {
        ok: false,
        code: 'SWITCH_COOLDOWN',
        retryAfterSeconds: Math.ceil((cooldownMs - elapsedMs) / 1000),
      }
    }
  }

  const switchesLast30Days = await prisma.deviceEvent.count({
    where: {
      user_id: userId,
      event_type: 'SWITCH_COMPLETED',
      created_at: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    },
  })
  if (switchesLast30Days >= SWITCH_LIMIT_PER_30_DAYS) {
    return { ok: false, code: 'SWITCH_LIMIT' }
  }

  return prisma.$transaction(async (tx) => {
    const actives = await tx.deviceBinding.findMany({ where: { user_id: userId, status: 'ACTIVE' } })
    for (const binding of actives) {
      if (binding.device_id === deviceId) continue
      await tx.deviceBinding.update({
        where: { id: binding.id },
        data: { status: 'REVOKED', revoked_at: new Date(), revoke_reason: reason },
      })
      await tx.deviceEvent.create({
        data: {
          user_id: userId,
          device_id: binding.device_id,
          event_type: 'REVOKED',
          actor_id: actorId,
          metadata: { reason },
        },
      })
      await tx.auditLog.create({
        data: {
          actor_id: actorId,
          action: 'DEVICE_REVOKED',
          entity_type: 'DeviceBinding',
          entity_id: binding.id,
          reason,
        },
      })
    }

    const existing = await tx.deviceBinding.findFirst({
      where: { user_id: userId, device_id: deviceId },
    })
    const binding = existing
      ? await tx.deviceBinding.update({
          where: { id: existing.id },
          data: { status: 'ACTIVE', revoked_at: null, revoke_reason: null },
        })
      : await tx.deviceBinding.create({ data: { user_id: userId, device_id: deviceId, status: 'ACTIVE' } })

    await tx.deviceEvent.create({
      data: {
        user_id: userId,
        device_id: deviceId,
        event_type: 'SWITCH_COMPLETED',
        actor_id: actorId,
        metadata: { reason },
      },
    })
    await tx.auditLog.create({
      data: {
        actor_id: actorId,
        action: 'DEVICE_SWITCH_COMPLETED',
        entity_type: 'DeviceBinding',
        entity_id: binding.id,
        before_after: { revoked: actives.map((b) => b.device_id), active: deviceId },
        reason,
      },
    })
    return { ok: true as const, bindingId: binding.id }
  })
}

export type DeviceGuard = { ok: true } | { ok: false; status: number; code: string; error: string }

/**
 * Pengikatan perangkat hanya berlaku untuk akun peserta trial atau berbayar.
 * - ADMIN bebas berpindah perangkat (tidak pernah diminta verifikasi OTP).
 * - Akun tanpa grant trial dan tanpa entitlement aktif tidak dibatasi perangkat.
 */
export async function requiresDeviceBinding(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  })
  if (!user || user.role === 'ADMIN') return false

  const [grant, entitlement] = await Promise.all([
    prisma.userFreeGrant.findUnique({
      where: { user_id: userId },
      select: { granted_attempts: true },
    }),
    prisma.entitlement.findFirst({
      where: { user_id: userId, status: 'ACTIVE', expires_at: { gt: new Date() } },
      select: { id: true },
    }),
  ])

  return (grant?.granted_attempts ?? 0) > 0 || entitlement !== null
}

/**
 * Validasi perangkat untuk request pengguna (DEV-03).
 * - Hanya akun trial/berbayar yang dibatasi; admin dan akun tanpa akses dilewatkan.
 * - Bila belum ada binding: perangkat pada request diikat sebagai perangkat pertama.
 * - Bila sudah ada: token perangkat harus cocok dengan binding ACTIVE.
 */
export async function ensureDeviceForRequest(req: Request, userId: string): Promise<DeviceGuard> {
  if (!(await requiresDeviceBinding(userId))) return { ok: true }

  const raw = (req.headers.get('x-device-token') || '').trim()
  const active = await getActiveBinding(userId)

  if (!active) {
    if (!raw) {
      return {
        ok: false,
        status: 403,
        code: 'DEVICE_NOT_REGISTERED',
        error: 'Perangkat belum terdaftar. Masuk ulang untuk mengikat perangkat ini.',
      }
    }
    const device = await getOrCreateDevice(raw)
    const outcome = await bindFirstDevice(userId, device.id)
    if (outcome.status === 'CONFLICT') {
      return { ok: false, status: 409, code: 'DEVICE_SWITCH_REQUIRED', error: 'Akun terikat ke perangkat lain' }
    }
    return { ok: true }
  }

  if (!raw) {
    return {
      ok: false,
      status: 403,
      code: 'DEVICE_TOKEN_REQUIRED',
      error: 'Token perangkat tidak dikirim. Masuk ulang pada perangkat ini.',
    }
  }
  if (hashDeviceToken(raw) !== active.device.token_hash) {
    return {
      ok: false,
      status: 403,
      code: 'DEVICE_NOT_ACTIVE',
      error: 'Perangkat ini tidak aktif untuk akun tersebut.',
    }
  }
  return { ok: true }
}
