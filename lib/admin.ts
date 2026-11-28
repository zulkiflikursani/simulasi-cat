import { prisma } from './prisma'
import { getAuthResult } from './auth'

export type AdminGuard =
  | { ok: true; userId: string }
  | { ok: false; status: number; error: string }

/** Hanya role ADMIN yang boleh mengakses endpoint admin. */
export async function requireAdmin(req: Request): Promise<AdminGuard> {
  const auth = await getAuthResult(req)
  if (auth.state !== 'ok') {
    return { ok: false, status: 401, error: 'Autentikasi diperlukan' }
  }
  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: { role: true, status: true },
  })
  if (!user || user.role !== 'ADMIN' || user.status === 'BLOCKED') {
    return { ok: false, status: 403, error: 'Akses admin diperlukan' }
  }
  return { ok: true, userId: auth.userId }
}

export async function writeAudit(params: {
  actorId: string
  action: string
  entityType: string
  entityId: string
  beforeAfter?: unknown
  reason?: string
}) {
  await prisma.auditLog.create({
    data: {
      actor_id: params.actorId,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId,
      before_after: (params.beforeAfter ?? {}) as object,
      reason: params.reason ?? null,
    },
  })
}
