/**
 * Seed paket simulasi SKD penuh: 110 soal (TWK 30 · TIU 35 · TKP 45) dalam 100 menit.
 *
 * Komposisi dan durasi mengikuti SKD CAT CPNS resmi (BKN): 110 soal, 100 menit.
 * Ambang batas memakai angka nasional 65/80/166 karena skor maksimum paket ini
 * tepat 150/175/225 (30/35/45 soal × 5 poin), sehingga tidak perlu diskalakan.
 *
 * Sumber soal: bank soal yang sudah ada. Soal berstatus ACTIVE dipakai lebih dulu;
 * bila kategori belum cukup (TKP baru 30 soal ACTIVE), sisa diambil dari bank dan
 * ditandai ACTIVE karena sudah masuk paket ujian aktif. Soal duplikat (content_hash
 * sama) dilewati.
 *
 * Jalankan:
 *   node --env-file=.env scripts/seed-skd-package.mjs --dry-run
 *   node --env-file=.env scripts/seed-skd-package.mjs --confirm
 *
 * Tanpa --confirm skrip hanya menampilkan rencana dan tidak menulis apa pun.
 */
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const DRY_RUN = process.argv.includes('--dry-run')
const CONFIRM = process.argv.includes('--confirm')

/**
 * Alamat database tujuan tanpa kredensial: hanya host, port, dan nama database.
 * User dan password tidak pernah ikut dicetak supaya aman masuk log.
 */
function targetDatabase() {
  const url = process.env.DATABASE_URL
  if (!url) return 'DATABASE_URL tidak diset'
  try {
    const parsed = new URL(url)
    const nama = parsed.pathname.replace(/^\//, '') || '(tanpa nama database)'
    return `${parsed.hostname}:${parsed.port || '(port default)'}/${nama}`
  } catch {
    return 'DATABASE_URL tidak bisa diurai (periksa formatnya)'
  }
}

/** Daftar soal yang statusnya ikut berubah DRAFT → ACTIVE bila seed dijalankan. */
function cetakPromosi(chosen) {
  const draft = chosen.filter((item) => item.question.status !== 'ACTIVE')
  if (draft.length === 0) {
    console.log('Promosi DRAFT → ACTIVE: tidak ada (semua soal sudah ACTIVE).')
    return
  }
  console.log(`Promosi DRAFT → ACTIVE (${draft.length} soal):`)
  for (const { category, question } of draft) {
    console.log(`  - ${category} ${question.external_id}`)
  }
}

const PACKAGE = {
  code: 'SKD-110-T01',
  title: 'Simulasi SKD CPNS — 110 Soal',
  status: 'ACTIVE',
  duration_seconds: 6000, // 100 menit
  question_count: 110,
  scoring_config: {
    single_choice: { correct: 5, wrong: 0 },
    tkp: { mode: 'weight', max: 5 },
    passing_grade: { TWK: 65, TIU: 80, TKP: 166 },
  },
}

const COMPOSITION = [
  { category: 'TWK', count: 30 },
  { category: 'TIU', count: 35 },
  { category: 'TKP', count: 45 },
]

async function pickQuestions() {
  const chosen = []
  const usedHashes = new Set()

  for (const { category, count } of COMPOSITION) {
    // ACTIVE lebih dulu (urutan alfabetis), lalu soal lain di bank.
    const candidates = await prisma.question.findMany({
      where: { category, current_version_id: { not: null } },
      select: {
        id: true,
        external_id: true,
        status: true,
        current_version_id: true,
        current_version: { select: { id: true, content_hash: true } },
      },
      orderBy: [{ status: 'asc' }, { external_id: 'asc' }],
    })

    let picked = 0
    for (const candidate of candidates) {
      if (picked >= count) break
      const version = candidate.current_version
      if (!version) continue
      if (usedHashes.has(version.content_hash)) continue

      usedHashes.add(version.content_hash)
      chosen.push({ category, question: candidate, versionId: version.id })
      picked += 1
    }

    if (picked < count) {
      throw new Error(
        `Soal ${category} tidak cukup: hanya ${picked} dari ${count} yang tersedia di bank.`
      )
    }
  }

  return chosen
}

async function main() {
  console.log(`Target database: ${targetDatabase()}`)

  const chosen = await pickQuestions()

  const summary = COMPOSITION.map(({ category }) => {
    const rows = chosen.filter((item) => item.category === category)
    const draft = rows.filter((item) => item.question.status !== 'ACTIVE').length
    return `${category} ${rows.length} soal${draft > 0 ? ` (${draft} dari DRAFT → ACTIVE)` : ''}`
  })
  console.log(`Komposisi: ${summary.join(' · ')} · durasi ${PACKAGE.duration_seconds / 60} menit`)

  cetakPromosi(chosen)

  if (DRY_RUN) {
    console.log('Dry run: tidak ada perubahan database.')
    return
  }

  if (!CONFIRM) {
    console.log(
      'Belum ada perubahan database. Periksa target dan daftar di atas, lalu jalankan ulang dengan --confirm.'
    )
    process.exitCode = 1
    return
  }

  const existing = await prisma.package.findUnique({ where: { code: PACKAGE.code } })
  const attemptCount = existing
    ? await prisma.attempt.count({ where: { package_version_id: existing.id } })
    : 0
  if (attemptCount > 0) {
    throw new Error(
      `Paket ${PACKAGE.code} sudah dipakai ${attemptCount} attempt; komposisi soal tidak boleh disusun ulang.`
    )
  }

  await prisma.$transaction(async (tx) => {
    const pkg = existing
      ? await tx.package.update({ where: { id: existing.id }, data: PACKAGE })
      : await tx.package.create({ data: PACKAGE })

    await tx.packageQuestion.deleteMany({ where: { package_id: pkg.id } })
    await tx.packageQuestion.createMany({
      data: chosen.map((item, index) => ({
        package_id: pkg.id,
        package_version_id: pkg.id,
        question_version_id: item.versionId,
        position: index + 1,
      })),
    })

    const draftIds = chosen
      .filter((item) => item.question.status !== 'ACTIVE')
      .map((item) => item.question.id)
    if (draftIds.length > 0) {
      await tx.question.updateMany({
        where: { id: { in: draftIds } },
        data: { status: 'ACTIVE' },
      })
    }
  })

  console.log(
    `Selesai pada ${targetDatabase()}. Paket ${PACKAGE.code} ${existing ? 'diperbarui' : 'dibuat'} dengan ${chosen.length} soal.`
  )
}

main()
  .catch((error) => {
    console.error('Gagal seed paket SKD:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
