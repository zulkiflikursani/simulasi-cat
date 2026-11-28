import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, writeAudit } from '@/lib/admin'

const ALLOWED_STATUS = ['DRAFT', 'ACTIVE', 'ARCHIVED']
const MIN_QUESTIONS = 10

export async function GET(req: Request) {
  try {
    const guard = await requireAdmin(req)
    if (!guard.ok) {
      return NextResponse.json({ error: guard.error }, { status: guard.status })
    }

    const packages = await prisma.package.findMany({
      orderBy: { code: 'asc' },
      select: {
        id: true,
        code: true,
        title: true,
        status: true,
        question_count: true,
        duration_seconds: true,
        _count: { select: { package_questions: true, attempts: true } },
      },
    })

    return NextResponse.json({
      packages: packages.map((p) => ({
        id: p.id,
        code: p.code,
        title: p.title,
        status: p.status,
        question_count: p.question_count,
        question_total: p._count.package_questions,
        attempts: p._count.attempts,
        duration_seconds: p.duration_seconds,
      })),
    })
  } catch (e) {
    console.error('Admin packages error:', e)
    return NextResponse.json({ error: 'Gagal memuat paket' }, { status: 500 })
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

    const pkg = await prisma.package.findUnique({
      where: { id: body.id },
      select: { status: true, code: true, _count: { select: { package_questions: true } } },
    })
    if (!pkg) {
      return NextResponse.json({ error: 'Paket tidak ditemukan' }, { status: 404 })
    }
    if (body.status === 'ACTIVE' && pkg._count.package_questions < MIN_QUESTIONS) {
      return NextResponse.json(
        { error: `Paket hanya punya ${pkg._count.package_questions} soal; minimal ${MIN_QUESTIONS} untuk diaktifkan.` },
        { status: 409 }
      )
    }

    const updated = await prisma.package.update({
      where: { id: body.id },
      data: { status: body.status },
      select: { id: true, status: true },
    })
    await writeAudit({
      actorId: guard.userId,
      action: 'PACKAGE_STATUS_CHANGED',
      entityType: 'Package',
      entityId: body.id,
      beforeAfter: { code: pkg.code, from: pkg.status, to: updated.status },
    })

    return NextResponse.json({ package: updated })
  } catch (e) {
    console.error('Admin package update error:', e)
    return NextResponse.json({ error: 'Gagal mengubah status paket' }, { status: 500 })
  }
}
