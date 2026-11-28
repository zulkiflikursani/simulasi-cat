import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/** Katalog paket: hanya paket ACTIVE yang boleh terlihat peserta (EXAM-01). */
export async function GET() {
  try {
    const packages = await prisma.package.findMany({
      where: { status: 'ACTIVE' },
      select: {
        id: true,
        code: true,
        title: true,
        question_count: true,
        duration_seconds: true,
        status: true,
      },
      orderBy: { code: 'asc' },
    })

    return NextResponse.json({ packages })
  } catch (e) {
    console.error('Packages error:', e)
    return NextResponse.json({ error: 'Gagal memuat paket' }, { status: 500 })
  }
}
