import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, writeAudit } from '@/lib/admin'

const PAGE_SIZE = 25
const ALLOWED_STATUS = ['DRAFT', 'ACTIVE', 'ARCHIVED']

export async function GET(req: Request) {
  try {
    const guard = await requireAdmin(req)
    if (!guard.ok) {
      return NextResponse.json({ error: guard.error }, { status: guard.status })
    }

    const { searchParams } = new URL(req.url)
    const q = (searchParams.get('q') || '').trim()
    const category = searchParams.get('category') || ''
    const status = searchParams.get('status') || ''
    const page = Math.max(1, Number(searchParams.get('page') || '1'))

    const where = {
      ...(category ? { category } : {}),
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { external_id: { contains: q } },
              { current_version: { stem: { contains: q } } },
            ],
          }
        : {}),
    }

    const [total, items, byStatus] = await Promise.all([
      prisma.question.count({ where }),
      prisma.question.findMany({
        where,
        orderBy: { external_id: 'asc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          external_id: true,
          category: true,
          subtopic_code: true,
          question_type: true,
          status: true,
          current_version: { select: { id: true, stem: true, explanation: true } },
        },
      }),
      prisma.question.groupBy({ by: ['status'], _count: { _all: true } }),
    ])

    return NextResponse.json({
      items,
      total,
      page,
      page_size: PAGE_SIZE,
      status_counts: byStatus.map((s) => ({ status: s.status, count: s._count._all })),
    })
  } catch (e) {
    console.error('Admin questions error:', e)
    return NextResponse.json({ error: 'Gagal memuat soal' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const guard = await requireAdmin(req)
    if (!guard.ok) {
      return NextResponse.json({ error: guard.error }, { status: guard.status })
    }

    const body = (await req.json().catch(() => ({}))) as { id?: string; status?: string }
    if (!body.id || !body.status || !ALLOWED_STATUS.includes(body.status)) {
      return NextResponse.json({ error: 'id dan status (DRAFT/ACTIVE/ARCHIVED) wajib diisi' }, { status: 400 })
    }

    const before = await prisma.question.findUnique({
      where: { id: body.id },
      select: { status: true, current_version_id: true },
    })
    if (!before) {
      return NextResponse.json({ error: 'Soal tidak ditemukan' }, { status: 404 })
    }
    if (body.status === 'ACTIVE' && !before.current_version_id) {
      return NextResponse.json({ error: 'Soal belum punya versi aktif' }, { status: 409 })
    }

    const updated = await prisma.question.update({
      where: { id: body.id },
      data: { status: body.status },
      select: { id: true, status: true },
    })
    await writeAudit({
      actorId: guard.userId,
      action: 'QUESTION_STATUS_CHANGED',
      entityType: 'Question',
      entityId: updated.id,
      beforeAfter: { from: before.status, to: updated.status },
    })

    return NextResponse.json({ question: updated })
  } catch (e) {
    console.error('Admin question update error:', e)
    return NextResponse.json({ error: 'Gagal mengubah status soal' }, { status: 500 })
  }
}
