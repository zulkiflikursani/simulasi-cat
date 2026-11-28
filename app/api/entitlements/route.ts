import { NextResponse } from 'next/server'
import { listPaidQuotas, summarizePaidQuotas } from '@/lib/entitlement'
import { requireUserId } from '@/lib/auth'

/** Kuota berbayar milik pengguna (PRD 7.4 langkah 7-8). */
export async function GET(req: Request) {
  const auth = await requireUserId(req)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const quotas = await listPaidQuotas(auth.userId)
    return NextResponse.json({
      summary: summarizePaidQuotas(quotas),
      entitlements: quotas,
    })
  } catch (error) {
    console.error('Entitlements error:', error)
    return NextResponse.json({ error: 'Gagal memuat kuota berbayar' }, { status: 500 })
  }
}
