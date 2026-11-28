/**
 * Seed paket soal FR (field report) ke database dan tulis sumber JSON-nya.
 *
 * Paket FR-050-T01 berisi 50 soal: 20 TWK, 20 TIU, 10 TKP — komposisi yang sama
 * dengan paket HOTS-050 supaya grader, ambang batas, dan halaman hasil bekerja
 * tanpa pengecualian. Soal ditulis berdasarkan topik field report SKD CPNS 2024,
 * bukan salinan soal pihak lain.
 *
 * Jalankan: node --env-file=.env scripts/seed-fr-package.mjs
 */
import { PrismaClient } from '@prisma/client'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { twkRecords } from './data/fr-twk.mjs'
import { tiuRecords } from './data/fr-tiu.mjs'
import { tkpRecords } from './data/fr-tkp.mjs'

const prisma = new PrismaClient()

const PACKAGE = {
  code: 'FR-050-T01',
  title: 'Paket Field Report SKD CPNS',
  status: 'ACTIVE',
  duration_seconds: 4500,
  question_count: 50,
  scoring_config: {
    single_choice: { correct: 5, wrong: 0 },
    tkp: { mode: 'weight', max: 5 },
    passing_grade: { TWK: 44, TIU: 46, TKP: 37 },
  },
}

const GEN_DIR = path.join(process.cwd(), 'bank-soal', 'gen')
const LABELS = ['A', 'B', 'C', 'D', 'E']

const records = [...twkRecords, ...tiuRecords, ...tkpRecords]

function contentHash(record) {
  return crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        stem: record.stem,
        options: record.options,
        answer_key: record.answer_key,
        image_url: record.image_url || null,
      })
    )
    .digest('hex')
}

function validate() {
  const problems = []
  if (records.length !== PACKAGE.question_count) {
    problems.push(`jumlah soal ${records.length}, seharusnya ${PACKAGE.question_count}`)
  }

  const positions = new Set()
  const externalIds = new Set()
  const hashes = new Set()
  const byCategory = {}

  for (const record of records) {
    if (record.package_code !== PACKAGE.code) problems.push(`${record.external_id}: package_code salah`)
    if (positions.has(record.package_position)) problems.push(`posisi ganda: ${record.package_position}`)
    if (externalIds.has(record.external_id)) problems.push(`external_id ganda: ${record.external_id}`)
    positions.add(record.package_position)
    externalIds.add(record.external_id)

    const hash = contentHash(record)
    if (hashes.has(hash)) problems.push(`isi duplikat: ${record.external_id}`)
    hashes.add(hash)

    byCategory[record.category] = (byCategory[record.category] ?? 0) + 1

    const labels = Object.keys(record.options).sort()
    if (labels.join('') !== LABELS.join('')) problems.push(`${record.external_id}: opsi bukan A-E lengkap`)

    if (record.question_type === 'TKP') {
      for (const label of LABELS) {
        const score = record.answer_key[`score_${label.toLowerCase()}`]
        if (!Number.isInteger(score) || score < 1 || score > 5) {
          problems.push(`${record.external_id}: skor opsi ${label} tidak valid`)
        }
      }
    } else if (!LABELS.includes(record.answer_key.correct_option)) {
      problems.push(`${record.external_id}: kunci jawaban tidak valid`)
    }

    if (!record.explanation || record.explanation.length < 40) {
      problems.push(`${record.external_id}: penjelasan terlalu pendek`)
    }
  }

  for (let i = 1; i <= PACKAGE.question_count; i++) {
    if (!positions.has(i)) problems.push(`posisi ${i} kosong`)
  }

  if (problems.length > 0) {
    console.error(problems.join('\n'))
    throw new Error(`${problems.length} masalah pada data FR`)
  }

  console.log(`Validasi lolos: ${records.length} soal (${JSON.stringify(byCategory)}).`)
}

function writeSourceFiles() {
  fs.mkdirSync(GEN_DIR, { recursive: true })
  let written = 0
  for (const record of records) {
    const file = path.join(GEN_DIR, `${record.external_id}.json`)
    const body = JSON.stringify({ ...record, content_hash: contentHash(record) }, null, 2)
    const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
    if (existing !== body) {
      fs.writeFileSync(file, body, 'utf8')
      written++
    }
  }
  console.log(`Sumber JSON: ${written} berkas diperbarui di bank-soal/gen.`)
}

async function main() {
  validate()
  writeSourceFiles()

  let pkg = await prisma.package.findUnique({ where: { code: PACKAGE.code } })
  if (!pkg) {
    pkg = await prisma.package.create({ data: PACKAGE })
    console.log(`Package dibuat: ${pkg.code}`)
  } else {
    console.log(`Package sudah ada: ${pkg.code}`)
  }

  let created = 0
  let skipped = 0

  for (const record of records) {
    const existing = await prisma.question.findUnique({ where: { external_id: record.external_id } })
    if (existing) {
      skipped++
      continue
    }

    await prisma.$transaction(async (tx) => {
      const question = await tx.question.create({
        data: {
          external_id: record.external_id,
          category: record.category,
          subtopic_code: record.subtopic_code,
          question_type: record.question_type,
          status: 'ACTIVE',
        },
      })

      const version = await tx.questionVersion.create({
        data: {
          question_id: question.id,
          version: record.version,
          stem: record.stem,
          explanation: record.explanation,
          content_hash: contentHash(record),
          image_url: null,
          image_alt_text: null,
          fast_track: record.fast_track ?? null,
          option_rationales: record.option_rationales ?? null,
          is_immutable: false,
        },
      })

      for (const [index, label] of LABELS.entries()) {
        await tx.questionOption.create({
          data: {
            question_version_id: version.id,
            label,
            text: record.options[label],
            is_correct:
              record.question_type === 'SINGLE_CHOICE' && record.answer_key.correct_option === label,
            score:
              record.question_type === 'TKP'
                ? (record.answer_key[`score_${label.toLowerCase()}`] ?? null)
                : null,
            order_index: index,
          },
        })
      }

      await tx.packageQuestion.create({
        data: {
          package_id: pkg.id,
          package_version_id: pkg.id,
          question_version_id: version.id,
          position: record.package_position,
        },
      })

      await tx.question.update({ where: { id: question.id }, data: { current_version_id: version.id } })
    })

    created++
  }

  console.log(`Soal baru: ${created}, dilewati (sudah ada): ${skipped}.`)
  await prisma.$disconnect()
}

main().catch(async (error) => {
  console.error(error.message)
  await prisma.$disconnect()
  process.exit(1)
})
