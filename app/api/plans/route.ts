import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/** Katalog paket berbayar (PRD 7.4 langkah 1-2). */
export async function GET() {
  try {
    const plans = await prisma.plan.findMany({
      where: { status: 'ACTIVE' },
      select: {
        id: true,
        code: true,
        name: true,
        price: true,
        validity_days: true,
        attempt_quota: true,
        description: true,
      },
      orderBy: { price: 'asc' },
    })
    return NextResponse.json({ plans })
  } catch (error) {
    console.error('Plans error:', error)
    return NextResponse.json({ error: 'Gagal memuat paket berbayar' }, { status: 500 })
  }
}
