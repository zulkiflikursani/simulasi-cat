import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, writeAudit } from '@/lib/admin'

const PAGE_SIZE = 25
const ALLOWED_STATUS = ['ACTIVE', 'BLOCKED', 'PENDING_VERIFICATION']
const ALLOWED_ROLE = ['USER', 'ADMIN']

export async function GET(req: Request) {
  try {
    const guard = await requireAdmin(req)
    if (!guard.ok) {
      return NextResponse.json({ error: guard.error }, { status: guard.status })
    }

    const { searchParams } = new URL(req.url)
    const q = (searchParams.get('q') || '').trim()
    const page = Math.max(1, Number(searchParams.get('page') || '1'))

    const where = q ? { OR: [{ email: { contains: q } }, { name: { contains: q } }] } : {}

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          email: true,
          name: true,
          status: true,
          role: true,
          email_verified_at: true,
          created_at: true,
          free_grant: { select: { granted_attempts: true, consumed_attempts: true } },
          orders: {
            orderBy: { created_at: 'desc' },
            take: 5,
            select: {
              id: true,
              amount: true,
              status: true,
              created_at: true,
              plan: { select: { code: true, name: true } },
            },
          },
          _count: { select: { attempts: true, device_bindings: true } },
        },
      }),
    ])

    return NextResponse.json({ users, total, page, page_size: PAGE_SIZE })
  } catch (e) {
    console.error('Admin users error:', e)
    return NextResponse.json({ error: 'Gagal memuat pengguna' }, { status: 500 })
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
      role?: string
    }
    if (!body.id) {
      return NextResponse.json({ error: 'id wajib diisi' }, { status: 400 })
    }
    if (body.status == null && body.role == null) {
      return NextResponse.json({ error: 'Tidak ada perubahan' }, { status: 400 })
    }
    if (body.status && !ALLOWED_STATUS.includes(body.status)) {
      return NextResponse.json({ error: 'Status tidak valid' }, { status: 400 })
    }
    if (body.role && !ALLOWED_ROLE.includes(body.role)) {
      return NextResponse.json({ error: 'Role tidak valid' }, { status: 400 })
    }
    // Cegah admin mengunci dirinya sendiri.
    if (body.id === guard.userId && (body.status === 'BLOCKED' || body.role === 'USER')) {
      return NextResponse.json(
        { error: 'Tidak dapat menurunkan atau memblokir akun sendiri' },
        { status: 409 }
      )
    }

    const before = await prisma.user.findUnique({
      where: { id: body.id },
      select: { status: true, role: true },
    })
    if (!before) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan' }, { status: 404 })
    }

    const updated = await prisma.user.update({
      where: { id: body.id },
      data: {
        ...(body.status ? { status: body.status } : {}),
        ...(body.role ? { role: body.role } : {}),
      },
      select: { id: true, status: true, role: true },
    })
    await writeAudit({
      actorId: guard.userId,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: updated.id,
      beforeAfter: { before, after: updated },
    })

    return NextResponse.json({ user: updated })
  } catch (e) {
    console.error('Admin user update error:', e)
    return NextResponse.json({ error: 'Gagal mengubah pengguna' }, { status: 500 })
  }
}
