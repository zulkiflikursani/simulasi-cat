import { PrismaClient } from '@prisma/client'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
// Tiap paket figural punya set soal teks sendiri (20 TWK + 10 TKP); bagian TIU
// yang membedakan analogi dan klasifikasi.
import { twkRecords as analogiTwk, tkpRecords as analogiTkp } from './data/fr-figural-text.mjs'
import { twkRecords as klasifikasiTwk, tkpRecords as klasifikasiTkp } from './data/fr-figural-text-t03.mjs'
import { analogiRecords, klasifikasiRecords } from './data/fr-figural-records.mjs'

const prisma = new PrismaClient()
const LABELS = ['A', 'B', 'C', 'D', 'E']
const GEN_DIR = path.join(process.cwd(), 'bank-soal', 'gen')

const PACKAGES = [
  {
    code: 'FR-050-T02',
    title: 'Paket Field Report Figural Analogi',
    status: 'ACTIVE',
    duration_seconds: 4500,
    question_count: 50,
    scoring_config: {
      single_choice: { correct: 5, wrong: 0 },
      tkp: { mode: 'weight', max: 5 },
      passing_grade: { TWK: 44, TIU: 46, TKP: 37 },
    },
    twk: analogiTwk,
    figur: analogiRecords,
    tkp: analogiTkp,
  },
  {
    code: 'FR-050-T03',
    title: 'Paket Field Report Figural Klasifikasi',
    status: 'ACTIVE',
    duration_seconds: 4500,
    question_count: 50,
    scoring_config: {
      single_choice: { correct: 5, wrong: 0 },
      tkp: { mode: 'weight', max: 5 },
      passing_grade: { TWK: 44, TIU: 46, TKP: 37 },
    },
    twk: klasifikasiTwk,
    figur: klasifikasiRecords,
    tkp: klasifikasiTkp,
  },
]

function contentHash(record) {
  return crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        stem: record.stem,
        options: record.options,
        answer_key: record.answer_key,
        image_url: record.image_url || null,
      }),
    )
    .digest('hex')
}

function writeGen(record) {
  const file = path.join(GEN_DIR, `${record.external_id}.json`)
  const body = JSON.stringify(
    Object.assign({}, record, { content_hash: contentHash(record) }),
    null,
    2,
  )
  const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
  if (existing !== body) fs.writeFileSync(file, body, 'utf8')
}

async function main() {
  fs.mkdirSync(GEN_DIR, { recursive: true })
  for (const pkg of PACKAGES) {
    for (const rec of [...pkg.twk, ...pkg.figur, ...pkg.tkp]) writeGen(rec)
  }
  console.log('bank-soal/gen ditulis ulang untuk paket FR-050-T02 dan FR-050-T03.')

  const pkgRows = []
  for (const pkg of PACKAGES) {
    // Data paket hanya kolom Package; daftar soal (twk/figur/tkp) dipakai terpisah.
    const { twk, figur, tkp, ...packageData } = pkg
    void twk
    void figur
    void tkp
    let p = await prisma.package.findUnique({ where: { code: pkg.code } })
    if (!p) {
      p = await prisma.package.create({ data: packageData })
      console.log('Package dibuat:', p.code)
    } else {
      console.log('Package ada:', p.code)
    }
    pkgRows.push(p)
  }

  let created = 0
  let skipped = 0
  let linked = 0

  for (const pkg of PACKAGES) {
    const p = pkgRows.find((x) => x.code === pkg.code)
    const records = [...pkg.twk, ...pkg.figur, ...pkg.tkp]
    for (const rec of records) {
      const existing = await prisma.question.findUnique({
        where: { external_id: rec.external_id },
        select: {
          id: true,
          current_version_id: true,
          versions: { select: { id: true }, orderBy: { version: 'asc' } },
        },
      })

      let questionVersionId = existing?.current_version_id ?? existing?.versions[0]?.id ?? null

      if (questionVersionId) {
        skipped++
      } else {
        questionVersionId = await prisma.$transaction(async (tx) => {
          const question = await tx.question.create({
            data: {
              external_id: rec.external_id,
              category: rec.category,
              subtopic_code: rec.subtopic_code,
              question_type: rec.question_type,
              status: 'ACTIVE',
            },
          })
          const version = await tx.questionVersion.create({
            data: {
              question_id: question.id,
              version: rec.version ?? 1,
              stem: rec.stem,
              explanation: rec.explanation,
              content_hash: contentHash(rec),
              image_url: rec.image_url ?? null,
              image_alt_text: rec.image_alt_text ?? null,
              fast_track: rec.fast_track ?? null,
              option_rationales: rec.option_rationales ?? null,
              is_immutable: false,
            },
          })
          for (const [idx, label] of LABELS.entries()) {
            await tx.questionOption.create({
              data: {
                question_version_id: version.id,
                label,
                text: rec.options[label],
                is_correct:
                  rec.question_type === 'SINGLE_CHOICE' &&
                  rec.answer_key.correct_option === label,
                score:
                  rec.question_type === 'TKP'
                    ? (rec.answer_key[`score_${label.toLowerCase()}`] ?? null)
                    : null,
                order_index: idx,
              },
            })
          }
          await tx.question.update({
            where: { id: question.id },
            data: { current_version_id: version.id },
          })
          return version.id
        })
        created++
      }

      if (!questionVersionId) throw new Error(`${rec.external_id}: versi soal tidak ditemukan`)

      // Paket boleh memakai soal yang sudah ada; tautan posisi selalu disamakan
      // supaya seeder aman dijalankan berulang (lokal maupun hosting).
      await prisma.packageQuestion.upsert({
        where: { package_id_position: { package_id: p.id, position: rec.package_position } },
        update: { question_version_id: questionVersionId, package_version_id: p.id },
        create: {
          package_id: p.id,
          package_version_id: p.id,
          question_version_id: questionVersionId,
          position: rec.package_position,
        },
      })
      linked++
    }
  }

  console.log(
    `Soal baru: ${created}, dilewati (sudah ada): ${skipped}, tautan paket: ${linked}.`,
  )
  await prisma.$disconnect()
  process.exit(0)
}

main().catch(async (err) => {
  console.error('Gagal seed:', err?.message ?? err)
  await prisma.$disconnect()
  process.exit(1)
})
