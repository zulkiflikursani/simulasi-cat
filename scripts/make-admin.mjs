// Memberi role ADMIN ke akun yang sudah terverifikasi.
// Pemakaian: node scripts/make-admin.mjs peserta@contoh.com
import { PrismaClient } from '@prisma/client'

const email = (process.argv[2] || '').trim().toLowerCase()
if (!email) {
  console.error('Pemakaian: node scripts/make-admin.mjs <email>')
  process.exit(1)
}

const prisma = new PrismaClient()
try {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true, email_verified_at: true },
  })
  if (!user) {
    console.error(`Akun ${email} tidak ditemukan. Daftar dan verifikasi email dulu.`)
    process.exitCode = 1
  } else if (!user.email_verified_at) {
    console.error(`Akun ${email} belum terverifikasi. Selesaikan verifikasi email dulu.`)
    process.exitCode = 1
  } else {
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { role: 'ADMIN', status: 'ACTIVE' },
      select: { email: true, role: true },
    })
    await prisma.auditLog.create({
      data: {
        action: 'USER_ROLE_GRANTED',
        entity_type: 'User',
        entity_id: user.id,
        before_after: { from: user.role, to: 'ADMIN' },
        reason: 'make-admin script',
      },
    })
    console.log(`${updated.email} sekarang ${updated.role}. Masuk lalu buka /admin.`)
  }
} finally {
  await prisma.$disconnect()
}
