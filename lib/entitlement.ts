import type { Prisma } from '@prisma/client'
import { prisma } from './prisma'

/**
 * Entitlement berbayar (PRD §6.3, TIER-04..TIER-07, AC-10/AC-11/AC-13).
 * - Order PENDING tidak memberi akses.
 * - Aktivasi hanya lewat pembayaran tervalidasi (webhook) atau tindakan admin ber-audit.
 * - Kuota dipesan atomik (CAS) di transaksi yang sama dengan pembuatan attempt.
 * - Entitlement kedaluwarsa tidak bisa dipakai; attempt yang sudah berjalan tetap boleh selesai.
 */

export type PaidQuota = {
  entitlement_id: string
  plan_code: string
  plan_name: string
  expires_at: Date
  granted: number
  consumed: number
  /** null = tidak terbatas selama entitlement aktif. */
  remaining: number | null
}

export type PaidQuotaSummary = {
  active: number
  remaining: number | null
  expires_at: Date | null
}

function remainingOf(granted: number, consumed: number, unlimited: boolean): number | null {
  if (unlimited) return null
  return Math.max(0, granted - consumed)
}

/**
 * Akhir masa aktif untuk entitlement baru.
 * Pembelian/perpanjangan bersifat kumulatif: bila masih ada entitlement aktif,
 * masa berlakunya ditambahkan ke akhir entitlement terjauh, bukan mulai dari
 * sekarang (sisa hari sebelumnya tidak hangus).
 */
async function cumulativeExpiry(
  tx: Prisma.TransactionClient,
  userId: string,
  validityDays: number
): Promise<Date> {
  const now = new Date()
  const latest = await tx.entitlement.aggregate({
    where: { user_id: userId, status: 'ACTIVE', expires_at: { gt: now } },
    _max: { expires_at: true },
  })
  const base = latest._max.expires_at ?? now
  return new Date(base.getTime() + validityDays * 24 * 60 * 60 * 1000)
}

export async function listPaidQuotas(userId: string): Promise<PaidQuota[]> {
  const entitlements = await prisma.entitlement.findMany({
    where: { user_id: userId, status: 'ACTIVE', expires_at: { gt: new Date() } },
    include: { plan: { select: { code: true, name: true, attempt_quota: true } } },
    orderBy: { expires_at: 'asc' },
  })

  return entitlements.map((entitlement) => ({
    entitlement_id: entitlement.id,
    plan_code: entitlement.plan.code,
    plan_name: entitlement.plan.name,
    expires_at: entitlement.expires_at,
    granted: entitlement.granted_attempts,
    consumed: entitlement.consumed_attempts,
    remaining: remainingOf(
      entitlement.granted_attempts,
      entitlement.consumed_attempts,
      entitlement.plan.attempt_quota === null
    ),
  }))
}

/** Ringkasan untuk UI peserta: total sisa kuota berbayar (null = tak terbatas). */
export function summarizePaidQuotas(quotas: PaidQuota[]): PaidQuotaSummary {
  if (quotas.length === 0) return { active: 0, remaining: 0, expires_at: null }
  const unlimited = quotas.some((quota) => quota.remaining === null)
  const remaining = unlimited
    ? null
    : quotas.reduce((total, quota) => total + (quota.remaining ?? 0), 0)
  const usable = quotas.filter((quota) => quota.remaining === null || quota.remaining > 0)
  return {
    active: availableEntitlementCount(usable),
    remaining,
    expires_at: usable[0]?.expires_at ?? null,
  }
}

function availableEntitlementCount(usable: PaidQuota[]): number {
  return usable.length
}

export type ReserveOutcome =
  | { ok: true; entitlementId: string }
  | { ok: false; reason: 'NO_ENTITLEMENT' | 'QUOTA_EXHAUSTED' | 'EXPIRED' }

/**
 * Pesan satu attempt berbayar secara atomik.
 * Harus dipanggil di dalam transaksi yang juga membuat attempt.
 */
export async function reservePaidAttempt(
  tx: Prisma.TransactionClient,
  userId: string
): Promise<ReserveOutcome> {
  const entitlements = await tx.entitlement.findMany({
    where: { user_id: userId, status: 'ACTIVE' },
    include: { plan: { select: { attempt_quota: true } } },
    orderBy: { expires_at: 'asc' },
  })

  if (entitlements.length === 0) return { ok: false, reason: 'NO_ENTITLEMENT' }

  const now = Date.now()
  let sawExpired = false

  for (const entitlement of entitlements) {
    if (entitlement.expires_at.getTime() <= now) {
      sawExpired = true
      continue
    }
    const unlimited = entitlement.plan.attempt_quota === null
    if (!unlimited && entitlement.consumed_attempts >= entitlement.granted_attempts) continue

    const claimed = await tx.entitlement.updateMany({
      where: {
        id: entitlement.id,
        status: 'ACTIVE',
        expires_at: { gt: new Date(now) },
        consumed_attempts: entitlement.consumed_attempts,
      },
      data: { consumed_attempts: entitlement.consumed_attempts + 1 },
    })
    if (claimed.count === 1) return { ok: true, entitlementId: entitlement.id }
  }

  const exhausted = entitlements.some(
    (entitlement) =>
      entitlement.expires_at.getTime() > now &&
      entitlement.plan.attempt_quota !== null &&
      entitlement.consumed_attempts >= entitlement.granted_attempts
  )

  if (exhausted) return { ok: false, reason: 'QUOTA_EXHAUSTED' }
  return { ok: false, reason: sawExpired ? 'EXPIRED' : 'NO_ENTITLEMENT' }
}

export type ActivationResult = {
  status: 'ACTIVATED' | 'ALREADY_ACTIVE'
  entitlementId: string
  expires_at: Date
}

/**
 * Aktifkan order setelah pembayaran tervalidasi.
 * Idempoten: order yang sudah SUCCESS tidak membuat entitlement kedua.
 */
export async function activateOrder(params: {
  orderId: string
  actorId: string | null
  reason: string
  provider?: string
  providerPaymentId?: string | null
}): Promise<ActivationResult> {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: params.orderId },
      include: { plan: true, entitlements: { select: { id: true, expires_at: true } } },
    })
    if (!order) throw new Error('ORDER_NOT_FOUND')
    if (order.status === 'SUCCESS') {
      const existing = order.entitlements[0]
      if (!existing) throw new Error('ENTITLEMENT_MISSING')
      return {
        status: 'ALREADY_ACTIVE' as const,
        entitlementId: existing.id,
        expires_at: existing.expires_at,
      }
    }
    if (order.status !== 'PENDING') throw new Error('ORDER_NOT_PENDING')

    const claimed = await tx.order.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: 'SUCCESS' },
    })
    if (claimed.count !== 1) throw new Error('ORDER_ALREADY_PROCESSED')

    const startsAt = new Date()
    const expiresAt = await cumulativeExpiry(tx, order.user_id, order.plan.validity_days)
    const granted = order.plan.attempt_quota ?? 0

    const entitlement = await tx.entitlement.create({
      data: {
        user_id: order.user_id,
        plan_id: order.plan_id,
        order_id: order.id,
        starts_at: startsAt,
        expires_at: expiresAt,
        granted_attempts: granted,
        consumed_attempts: 0,
        source: 'PURCHASE',
        status: 'ACTIVE',
      },
      select: { id: true, expires_at: true },
    })

    if (params.provider) {
      await tx.payment.create({
        data: {
          order_id: order.id,
          provider: params.provider,
          provider_payment_id: params.providerPaymentId ?? null,
          status: 'SUCCESS',
          payload_hash: null,
        },
      })
    }

    await tx.auditLog.create({
      data: {
        actor_id: params.actorId,
        action: 'ENTITLEMENT_ACTIVATED',
        entity_type: 'Order',
        entity_id: order.id,
        before_after: {
          plan: order.plan.code,
          granted_attempts: granted,
          expires_at: expiresAt.toISOString(),
        },
        reason: params.reason,
      },
    })

    return { status: 'ACTIVATED' as const, entitlementId: entitlement.id, expires_at: entitlement.expires_at }
  })
}

/** Pemberian entitlement manual oleh admin: alasan wajib dan tercatat (ADM-04). */
export async function grantEntitlementManual(params: {
  userId: string
  planId: string
  actorId: string
  reason: string
}): Promise<{ entitlementId: string; expires_at: Date }> {
  return prisma.$transaction(async (tx) => {
    const plan = await tx.plan.findUnique({ where: { id: params.planId } })
    if (!plan) throw new Error('PLAN_NOT_FOUND')

    const startsAt = new Date()
    const expiresAt = await cumulativeExpiry(tx, params.userId, plan.validity_days)
    const entitlement = await tx.entitlement.create({
      data: {
        user_id: params.userId,
        plan_id: plan.id,
        starts_at: startsAt,
        expires_at: expiresAt,
        granted_attempts: plan.attempt_quota ?? 0,
        consumed_attempts: 0,
        source: 'ADMIN_MANUAL',
        status: 'ACTIVE',
      },
      select: { id: true, expires_at: true },
    })

    await tx.auditLog.create({
      data: {
        actor_id: params.actorId,
        action: 'ENTITLEMENT_GRANTED_MANUAL',
        entity_type: 'Entitlement',
        entity_id: entitlement.id,
        before_after: {
          user_id: params.userId,
          plan: plan.code,
          granted_attempts: plan.attempt_quota ?? 0,
          expires_at: expiresAt.toISOString(),
        },
        reason: params.reason,
      },
    })

    return { entitlementId: entitlement.id, expires_at: entitlement.expires_at }
  })
}
