// Menyiapkan satu paket berbayar contoh. Harga/kuota mengikuti keputusan bisnis (PRD §16 P0-05).
// Jalankan: node scripts/seed-plans.mjs
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const plan = await prisma.plan.upsert({
  where: { code: 'PAID-BASIC' },
  update: { price: 19900 },
  create: {
    code: 'PAID-BASIC',
    name: 'Paket Latihan Berbayar',
    price: 19900,
    validity_days: 30,
    attempt_quota: 5,
    status: 'ACTIVE',
    description: 'Lima attempt penuh, seluruh soal paket, dan pembahasan semua jawaban selama 30 hari.',
  },
})

console.log({ code: plan.code, price: plan.price, validity_days: plan.validity_days, attempt_quota: plan.attempt_quota })
await prisma.$disconnect()
