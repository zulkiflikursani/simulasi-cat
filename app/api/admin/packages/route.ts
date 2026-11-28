import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, writeAudit } from '@/lib/admin'
import { readPassingGrade, SKD_CATEGORIES, type PassingGrade } from '@/lib/passing-grade'

const ALLOWED_STATUS = ['DRAFT', 'ACTIVE', 'ARCHIVED']
const MIN_QUESTIONS = 10
const MAX_PASSING_GRADE = 1000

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
        scoring_config: true,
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
        passing_grade: readPassingGrade(p.scoring_config),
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

    const body = (await req.json().catch(() => ({}))) as {
      id?: string
      status?: string
      passing_grade?: Partial<PassingGrade>
    }
    if (!body.id) {
      return NextResponse.json({ error: 'id paket wajib diisi' }, { status: 400 })
    }
    if (body.status && !ALLOWED_STATUS.includes(body.status)) {
      return NextResponse.json(
        { error: 'status harus DRAFT/ACTIVE/ARCHIVED' },
        { status: 400 }
      )
    }

    if (!body.status && !body.passing_grade) {
      return NextResponse.json(
        { error: 'Tidak ada perubahan: kirim status dan/atau passing_grade' },
        { status: 400 }
      )
    }

    let passingGrade: PassingGrade | null = null
    if (body.passing_grade) {
      const values = SKD_CATEGORIES.map((category) => body.passing_grade?.[category])
      if (
        values.some(
          (v) => typeof v !== 'number' || !Number.isInteger(v) || v <= 0 || v > MAX_PASSING_GRADE
        )
      ) {
        return NextResponse.json(
          {
            error: `passing_grade.TWK/TIU/TKP wajib bilangan bulat 1-${MAX_PASSING_GRADE}`,
          },
          { status: 400 }
        )
      }
      passingGrade = {
        TWK: body.passing_grade.TWK as number,
        TIU: body.passing_grade.TIU as number,
        TKP: body.passing_grade.TKP as number,
      }
    }

    const pkg = await prisma.package.findUnique({
      where: { id: body.id },
      select: {
        status: true,
        code: true,
        scoring_config: true,
        _count: { select: { package_questions: true } },
      },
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

    const currentConfig =
      pkg.scoring_config && typeof pkg.scoring_config === 'object'
        ? (pkg.scoring_config as Record<string, unknown>)
        : {}

    const updated = await prisma.package.update({
      where: { id: body.id },
      data: {
        ...(body.status ? { status: body.status } : {}),
        ...(passingGrade
          ? { scoring_config: { ...currentConfig, passing_grade: passingGrade } }
          : {}),
      },
      select: { id: true, status: true, scoring_config: true },
    })

    if (body.status && body.status !== pkg.status) {
      await writeAudit({
        actorId: guard.userId,
        action: 'PACKAGE_STATUS_CHANGED',
        entityType: 'Package',
        entityId: body.id,
        beforeAfter: { code: pkg.code, from: pkg.status, to: updated.status },
      })
    }
    if (passingGrade) {
      await writeAudit({
        actorId: guard.userId,
        action: 'PACKAGE_PASSING_GRADE_CHANGED',
        entityType: 'Package',
        entityId: body.id,
        beforeAfter: {
          code: pkg.code,
          from: readPassingGrade(pkg.scoring_config),
          to: passingGrade,
        },
      })
    }

    return NextResponse.json({
      package: {
        id: updated.id,
        status: updated.status,
        passing_grade: readPassingGrade(updated.scoring_config),
      },
    })
  } catch (e) {
    console.error('Admin package update error:', e)
    return NextResponse.json({ error: 'Gagal mengubah status paket' }, { status: 500 })
  }
}
