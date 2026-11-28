import crypto from 'crypto'
import { parse } from 'csv-parse/sync'
import type { Prisma } from '@prisma/client'

/**
 * Pipeline import soal (PRD §9): parse CSV yang menghormati tanda kutip,
 * validasi per baris dengan kode kesalahan §9.5, lalu tulis atomik
 * (CREATE_ONLY / UPSERT) di dalam satu transaksi.
 */

export const IMPORT_MAX_BYTES = 10 * 1024 * 1024
export const IMPORT_MAX_ROWS = 5000
export const IMPORT_STORAGE_DIR = '.private/imports'

export const REQUIRED_COLUMNS = ['external_id', 'category', 'question_type', 'stem'] as const
const KNOWN_COLUMNS = new Set([
  ...REQUIRED_COLUMNS,
  'option_a',
  'option_b',
  'option_c',
  'option_d',
  'option_e',
  'correct_option',
  'score_a',
  'score_b',
  'score_c',
  'score_d',
  'score_e',
  'explanation',
  'subtopic_code',
  'status',
  // Diterima sesuai PRD §9.2 tetapi belum punya kolom di skema.
  'difficulty',
  'tags',
  'package_code',
])
const UNSTORED_COLUMNS = new Set(['difficulty', 'tags', 'package_code'])

const CATEGORIES = new Set(['TWK', 'TIU', 'TKP'])
const QUESTION_TYPES = new Set(['SINGLE_CHOICE', 'TKP'])
const LABELS = ['A', 'B', 'C', 'D', 'E'] as const
const TKP_SCORE_MIN = 0
const TKP_SCORE_MAX = 5
const STEM_MAX = 5000
const EXPLANATION_MAX = 10000
const OPTION_MAX = 2000
const UNSAFE_PATTERN = /<\s*(script|iframe|object|embed)\b|javascript\s*:|on[a-z]+\s*=/i

export type ImportMode = 'CREATE_ONLY' | 'UPSERT'

export type ImportIssue = {
  row: number | null
  column: string | null
  code: string
  message: string
}

export type ImportOption = {
  label: string
  text: string
  is_correct: boolean
  score: number | null
}

export type ImportRow = {
  row: number
  external_id: string
  category: string
  question_type: string
  stem: string
  explanation: string | null
  subtopic_code: string | null
  status: 'DRAFT' | 'ACTIVE'
  options: ImportOption[]
  content_hash: string
}

export type ImportValidation = {
  rows: ImportRow[]
  errors: ImportIssue[]
  warnings: ImportIssue[]
  total: number
  ignored_columns: string[]
}

export type ImportParseFailure = { ok: false; code: string; message: string; issues: ImportIssue[] }
export type ImportParseSuccess = { ok: true } & ImportValidation

export function isImportMode(value: unknown): value is ImportMode {
  return value === 'CREATE_ONLY' || value === 'UPSERT'
}

/** Hash isi soal; dipakai untuk memutuskan upsert perlu versi baru atau tidak. */
export function contentHash(input: {
  category: string
  question_type: string
  stem: string
  explanation: string | null
  options: ImportOption[]
}): string {
  const canonical = JSON.stringify({
    category: input.category,
    question_type: input.question_type,
    stem: input.stem.trim(),
    explanation: (input.explanation ?? '').trim() || null,
    options: [...input.options]
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((o) => ({
        label: o.label,
        text: o.text.trim(),
        correct: o.is_correct,
        score: o.score,
      })),
  })
  return crypto.createHash('sha256').update(canonical).digest('hex')
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim().toLowerCase()
}

function asString(row: string[], header: Map<string, number>, column: string): string {
  const index = header.get(column)
  if (index === undefined) return ''
  return (row[index] ?? '').trim()
}

/**
 * Parse + validasi file CSV.
 * - decoder fatal: encoding bukan UTF-8 ditolak (INVALID_ENCODING di route).
 * - kutip ganda, koma, dan newline di dalam sel ditangani csv-parse.
 */
export function parseImportCsv(text: string): ImportParseSuccess | ImportParseFailure {
  const issues: ImportIssue[] = []

  let table: string[][]
  try {
    table = parse(text, {
      bom: true,
      skip_empty_lines: true,
      trim: true,
      relax_column_count: false,
    }) as string[][]
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Struktur CSV tidak valid'
    return {
      ok: false,
      code: 'MALFORMED_CSV',
      message,
      issues: [{ row: null, column: null, code: 'MALFORMED_CSV', message }],
    }
  }

  if (table.length === 0) {
    const message = 'File kosong'
    return {
      ok: false,
      code: 'MALFORMED_CSV',
      message,
      issues: [{ row: null, column: null, code: 'MALFORMED_CSV', message }],
    }
  }

  const headerNames = table[0].map((name) => name.trim().toLowerCase())
  const header = new Map<string, number>()
  headerNames.forEach((name, index) => {
    if (!name) return
    if (header.has(name)) {
      issues.push({
        row: 1,
        column: name,
        code: 'MALFORMED_CSV',
        message: `Kolom "${name}" muncul lebih dari sekali di header`,
      })
      return
    }
    header.set(name, index)
  })

  const missingColumns = REQUIRED_COLUMNS.filter((column) => !header.has(column))
  if (missingColumns.length > 0) {
    for (const column of missingColumns) {
      issues.push({
        row: 1,
        column,
        code: 'MISSING_COLUMN',
        message: `Kolom wajib "${column}" tidak ada di header`,
      })
    }
    return { ok: false, code: 'MISSING_COLUMN', message: 'Header tidak lengkap', issues }
  }

  const ignoredColumns = headerNames.filter((name) => UNSTORED_COLUMNS.has(name))
  const unknownColumns = headerNames.filter((name) => name && !KNOWN_COLUMNS.has(name))
  const warnings: ImportIssue[] = unknownColumns.map((column) => ({
    row: 1,
    column,
    code: 'UNKNOWN_COLUMN',
    message: `Kolom "${column}" tidak dikenal dan diabaikan`,
  }))
  for (const column of ignoredColumns) {
    warnings.push({
      row: 1,
      column,
      code: 'COLUMN_NOT_STORED',
      message: `Kolom "${column}" belum punya tempat di skema; nilainya diabaikan`,
    })
  }

  const dataRows = table.slice(1)
  if (dataRows.length > IMPORT_MAX_ROWS) {
    const message = `Maksimal ${IMPORT_MAX_ROWS} baris per file, file berisi ${dataRows.length}`
    return {
      ok: false,
      code: 'TEXT_TOO_LONG',
      message,
      issues: [{ row: null, column: null, code: 'TEXT_TOO_LONG', message }],
    }
  }

  const errors: ImportIssue[] = []
  const rows: ImportRow[] = []
  const seenExternalIds = new Map<string, number>()
  const seenStems = new Map<string, number>()

  dataRows.forEach((raw, index) => {
    const rowNumber = index + 2
    const rowErrors: ImportIssue[] = []
    const add = (column: string | null, code: string, message: string) =>
      rowErrors.push({ row: rowNumber, column, code, message })

    const externalId = asString(raw, header, 'external_id')
    const category = asString(raw, header, 'category').toUpperCase()
    const questionType = asString(raw, header, 'question_type').toUpperCase()
    const stem = asString(raw, header, 'stem')
    const explanationRaw = asString(raw, header, 'explanation')
    const subtopic = asString(raw, header, 'subtopic_code')
    const statusRaw = asString(raw, header, 'status').toUpperCase()
    const correctRaw = asString(raw, header, 'correct_option').toUpperCase()

    if (!externalId) add('external_id', 'EMPTY_REQUIRED_FIELD', 'external_id wajib diisi')
    if (!stem) add('stem', 'EMPTY_REQUIRED_FIELD', 'stem wajib diisi')

    if (externalId) {
      const duplicateRow = seenExternalIds.get(externalId)
      if (duplicateRow !== undefined) {
        add('external_id', 'DUPLICATE_EXTERNAL_ID', `external_id sama dengan baris ${duplicateRow}`)
      } else {
        seenExternalIds.set(externalId, rowNumber)
      }
    }

    if (!CATEGORIES.has(category)) {
      add('category', 'INVALID_CATEGORY', 'category harus TWK, TIU, atau TKP')
    }
    if (!QUESTION_TYPES.has(questionType)) {
      add('question_type', 'INVALID_QUESTION_TYPE', 'question_type harus SINGLE_CHOICE atau TKP')
    }

    let status: 'DRAFT' | 'ACTIVE' = 'DRAFT'
    if (statusRaw) {
      if (statusRaw === 'DRAFT' || statusRaw === 'ACTIVE') {
        status = statusRaw
      } else {
        add('status', 'INVALID_STATUS', 'status harus DRAFT atau ACTIVE')
      }
    }

    if (stem.length > STEM_MAX) {
      add('stem', 'TEXT_TOO_LONG', `stem melebihi ${STEM_MAX} karakter`)
    }
    if (explanationRaw.length > EXPLANATION_MAX) {
      add('explanation', 'TEXT_TOO_LONG', `explanation melebihi ${EXPLANATION_MAX} karakter`)
    }

    const options: ImportOption[] = []
    for (const label of LABELS) {
      const column = `option_${label.toLowerCase()}`
      const text = asString(raw, header, column)
      if (!text) {
        if (label === 'A' || label === 'B') {
          add(column, 'EMPTY_REQUIRED_FIELD', `Opsi ${label} wajib diisi`)
        }
        continue
      }
      if (text.length > OPTION_MAX) {
        add(column, 'TEXT_TOO_LONG', `Opsi ${label} melebihi ${OPTION_MAX} karakter`)
      }
      options.push({ label, text, is_correct: false, score: null })
    }

    if (questionType === 'SINGLE_CHOICE') {
      if (!correctRaw) {
        add('correct_option', 'MISSING_CORRECT_OPTION', 'correct_option wajib untuk SINGLE_CHOICE')
      } else if (!LABELS.includes(correctRaw as (typeof LABELS)[number])) {
        add('correct_option', 'INVALID_CORRECT_OPTION', 'correct_option harus A sampai E')
      } else if (!options.some((option) => option.label === correctRaw)) {
        add(
          'correct_option',
          'INVALID_CORRECT_OPTION',
          `correct_option ${correctRaw} menunjuk opsi yang kosong`
        )
      } else {
        for (const option of options) option.is_correct = option.label === correctRaw
      }
    }

    if (questionType === 'TKP') {
      for (const option of options) {
        const column = `score_${option.label.toLowerCase()}`
        const rawScore = asString(raw, header, column)
        if (!rawScore) {
          add(column, 'MISSING_TKP_SCORE', `Skor opsi ${option.label} wajib untuk TKP`)
          continue
        }
        const score = Number(rawScore)
        if (
          !Number.isInteger(score) ||
          score < TKP_SCORE_MIN ||
          score > TKP_SCORE_MAX
        ) {
          add(
            column,
            'INVALID_TKP_SCORE',
            `Skor opsi ${option.label} harus bilangan bulat ${TKP_SCORE_MIN}-${TKP_SCORE_MAX}`
          )
          continue
        }
        option.score = score
      }
    }

    const normalizedOptions = options.map((option) => normalizeText(option.text))
    if (new Set(normalizedOptions).size !== normalizedOptions.length) {
      add(null, 'DUPLICATE_OPTION', 'Ada opsi dengan teks yang sama')
    }

    for (const text of [stem, explanationRaw, ...options.map((o) => o.text)]) {
      if (text && UNSAFE_PATTERN.test(text)) {
        add(null, 'UNSAFE_CONTENT', 'Konten memuat HTML/script yang tidak diizinkan')
        break
      }
    }

    const normalizedStem = normalizeText(stem)
    if (normalizedStem) {
      const duplicateStemRow = seenStems.get(normalizedStem)
      if (duplicateStemRow !== undefined) {
        warnings.push({
          row: rowNumber,
          column: 'stem',
          code: 'POSSIBLE_DUPLICATE_CONTENT',
          message: `Stem identik dengan baris ${duplicateStemRow}`,
        })
      } else {
        seenStems.set(normalizedStem, rowNumber)
      }
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors)
      return
    }

    const explanation = explanationRaw || null
    rows.push({
      row: rowNumber,
      external_id: externalId,
      category,
      question_type: questionType,
      stem,
      explanation,
      subtopic_code: subtopic || null,
      status,
      options,
      content_hash: contentHash({
        category,
        question_type: questionType,
        stem,
        explanation,
        options,
      }),
    })
  })

  return {
    ok: true,
    rows,
    errors,
    warnings,
    total: dataRows.length,
    ignored_columns: ignoredColumns,
  }
}

/** Konflik saat commit (duplikat/rasa balapan) yang harus membatalkan transaksi. */
export class ImportConflict extends Error {
  code: string
  issues: ImportIssue[]

  constructor(code: string, issues: ImportIssue[], message?: string) {
    super(message ?? code)
    this.name = 'ImportConflict'
    this.code = code
    this.issues = issues
  }
}

export type CommitOutcome = {
  created: number
  updated: number
  unchanged: number
}

type ExistingQuestion = {
  id: string
  external_id: string
  category: string
  question_type: string
  status: string
  current_version_id: string | null
  versions: Array<{
    id: string
    version: number
    stem: string
    explanation: string | null
    options: Array<{
      label: string
      text: string
      is_correct: boolean
      score: number | null
    }>
  }>
}

function hashOfStoredVersion(question: ExistingQuestion, version: ExistingQuestion['versions'][number]) {
  return contentHash({
    category: question.category,
    question_type: question.question_type,
    stem: version.stem,
    explanation: version.explanation,
    options: version.options.map((option) => ({
      label: option.label,
      text: option.text,
      is_correct: option.is_correct,
      score: option.score,
    })),
  })
}

/**
 * Tulis seluruh baris di dalam transaksi yang sudah dibuka route.
 * CREATE_ONLY: external_id yang sudah ada = konflik (batch dibatalkan).
 * UPSERT: konten identik dilewati; konten berubah membuat versi baru
 * sehingga attempt lama tetap membaca versinya sendiri (AC-09/AC-12).
 */
export async function commitImportRows(
  tx: Prisma.TransactionClient,
  rows: ImportRow[],
  mode: ImportMode
): Promise<CommitOutcome> {
  const externalIds = rows.map((row) => row.external_id)
  const existing = await tx.question.findMany({
    where: { external_id: { in: externalIds } },
    select: {
      id: true,
      external_id: true,
      category: true,
      question_type: true,
      status: true,
      current_version_id: true,
      versions: {
        orderBy: { version: 'desc' },
        select: {
          id: true,
          version: true,
          stem: true,
          explanation: true,
          options: {
            select: { label: true, text: true, is_correct: true, score: true },
            orderBy: { label: 'asc' },
          },
        },
      },
    },
  })

  const byExternalId = new Map<string, ExistingQuestion>()
  for (const question of existing) {
    byExternalId.set(question.external_id, question)
  }

  if (mode === 'CREATE_ONLY' && byExternalId.size > 0) {
    const issues: ImportIssue[] = [...byExternalId.values()].map((question) => ({
      row: 0,
      column: 'external_id',
      code: 'DUPLICATE_EXTERNAL_ID',
      message: `external_id ${question.external_id} sudah ada di bank soal`,
    }))
    throw new ImportConflict('DUPLICATE_EXTERNAL_ID', issues)
  }

  let created = 0
  let updated = 0
  let unchanged = 0

  for (const row of rows) {
    const current = byExternalId.get(row.external_id)

    if (!current) {
      const question = await tx.question.create({
        data: {
          external_id: row.external_id,
          category: row.category,
          subtopic_code: row.subtopic_code,
          question_type: row.question_type,
          status: row.status,
          versions: {
            create: {
              version: 1,
              stem: row.stem,
              explanation: row.explanation,
              content_hash: row.content_hash,
              options: {
                create: row.options.map((option, index) => ({
                  label: option.label,
                  text: option.text,
                  is_correct: option.is_correct,
                  score: option.score,
                  order_index: index,
                })),
              },
            },
          },
        },
        select: { id: true, versions: { select: { id: true } } },
      })
      await tx.question.update({
        where: { id: question.id },
        data: { current_version_id: question.versions[0]?.id ?? null },
      })
      created += 1
      continue
    }

    const latest = current.versions[0]
    const latestMatches =
      latest !== undefined && hashOfStoredVersion(current, latest) === row.content_hash

    if (latestMatches) {
      // Tidak ada perubahan konten; sinkronkan metadata saja.
      if (current.status !== row.status) {
        await tx.question.update({
          where: { id: current.id },
          data: { status: row.status },
        })
        updated += 1
      } else {
        unchanged += 1
      }
      continue
    }

    const nextVersion = (latest?.version ?? 0) + 1
    const version = await tx.questionVersion.create({
      data: {
        question_id: current.id,
        version: nextVersion,
        stem: row.stem,
        explanation: row.explanation,
        content_hash: row.content_hash,
        options: {
          create: row.options.map((option, index) => ({
            label: option.label,
            text: option.text,
            is_correct: option.is_correct,
            score: option.score,
            order_index: index,
          })),
        },
      },
      select: { id: true },
    })
    await tx.question.update({
      where: { id: current.id },
      data: {
        current_version_id: version.id,
        category: row.category,
        subtopic_code: row.subtopic_code,
        question_type: row.question_type,
        status: row.status,
      },
    })
    updated += 1
  }

  return { created, updated, unchanged }
}
