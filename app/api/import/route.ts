import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin'
import {
  IMPORT_MAX_BYTES,
  IMPORT_STORAGE_DIR,
  isImportMode,
  parseImportCsv,
} from '@/lib/import'

const IDEMPOTENCY_PREFIX = 'admin:'

function fileKeyFor(sha256: string): string {
  return path.posix.join(IMPORT_STORAGE_DIR, `${sha256}.csv`)
}

async function storeSourceFile(sha256: string, bytes: Buffer): Promise<string> {
  const directory = path.join(process.cwd(), IMPORT_STORAGE_DIR)
  await fs.mkdir(directory, { recursive: true })
  const fileKey = fileKeyFor(sha256)
  await fs.writeFile(path.join(process.cwd(), fileKey), bytes)
  return fileKey
}

/**
 * Unggah + dry-run (PRD §9.4 langkah 2-7, Q-05..Q-07).
 * Menyimpan file sumber di penyimpanan privat, membuat ImportBatch,
 * lalu menyimpan laporan validasi. Commit dilakukan di /api/import/:id/commit.
 */
export async function POST(req: Request) {
  const guard = await requireAdmin(req)
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status })
  }

  const contentType = req.headers.get('content-type') || ''
  if (!contentType.includes('multipart/form-data')) {
    return NextResponse.json(
      { error: 'File tidak ditemukan. Kirim CSV sebagai multipart/form-data.' },
      { status: 400 }
    )
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'File tidak ditemukan', code: 'MISSING_FILE' }, { status: 400 })
    }

    const mode = formData.get('mode') ?? 'CREATE_ONLY'
    if (!isImportMode(mode)) {
      return NextResponse.json(
        { error: 'Mode import harus CREATE_ONLY atau UPSERT', code: 'INVALID_MODE' },
        { status: 400 }
      )
    }

    const rawKey = formData.get('idempotency_key')
    const providedKey = typeof rawKey === 'string' ? rawKey.trim() : ''

    if (!file.name.toLowerCase().endsWith('.csv')) {
      return NextResponse.json(
        {
          error: 'Hanya file CSV yang didukung saat ini. Ekspor XLSX ke CSV UTF-8 terlebih dahulu.',
          code: 'INVALID_FILE_TYPE',
        },
        { status: 400 }
      )
    }

    const bytes = Buffer.from(await file.arrayBuffer())
    if (bytes.byteLength === 0) {
      return NextResponse.json({ error: 'File kosong', code: 'MALFORMED_CSV' }, { status: 400 })
    }
    if (bytes.byteLength > IMPORT_MAX_BYTES) {
      return NextResponse.json(
        { error: 'Ukuran file melebihi 10 MB', code: 'TEXT_TOO_LONG' },
        { status: 400 }
      )
    }

    let text: string
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    } catch {
      return NextResponse.json(
        { error: 'File harus UTF-8 tanpa BOM ganda. Simpan ulang sebagai CSV UTF-8.', code: 'INVALID_ENCODING' },
        { status: 400 }
      )
    }
    if (text.includes('\uFFFD')) {
      return NextResponse.json(
        { error: 'Encoding file rusak (bukan UTF-8).', code: 'INVALID_ENCODING' },
        { status: 400 }
      )
    }

    const sha256 = crypto.createHash('sha256').update(bytes).digest('hex')
    const idempotencyKey = providedKey
      ? `${IDEMPOTENCY_PREFIX}${providedKey}`
      : `file:${sha256}:${mode}`

    const fileKey = fileKeyFor(sha256)
    const existingBatch = await prisma.importBatch.findUnique({ where: { idempotency_key: idempotencyKey } })

    if (existingBatch) {
      const summary = (existingBatch.summary ?? {}) as { source?: { sha256?: string; mode?: string } }
      const sameSource =
        summary.source?.sha256 === sha256 || existingBatch.file_key === fileKey
      if (!sameSource || existingBatch.mode !== mode) {
        return NextResponse.json(
          {
            error: 'Idempotency key sudah dipakai untuk file atau mode lain.',
            code: 'IDEMPOTENCY_KEY_REUSED',
          },
          { status: 409 }
        )
      }
      return NextResponse.json({
        batch: {
          id: existingBatch.id,
          status: existingBatch.status,
          mode: existingBatch.mode,
          total_rows: existingBatch.total_rows,
          valid_rows: existingBatch.valid_rows,
          invalid_rows: existingBatch.invalid_rows,
          idempotency_key: existingBatch.idempotency_key,
        },
        report: existingBatch.summary ?? {},
        reused: true,
      })
    }

    const validation = parseImportCsv(text)
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.message, code: validation.code, invalid_rows: validation.issues },
        { status: 400 }
      )
    }

    await storeSourceFile(sha256, bytes)

    const batch = await prisma.importBatch.create({
      data: {
        file_key: fileKey,
        mode,
        status: 'UPLOADED',
        total_rows: validation.total,
        valid_rows: validation.rows.length,
        invalid_rows: validation.errors.length,
        idempotency_key: idempotencyKey,
        actor_id: guard.userId,
        summary: {},
      },
    })

    const report = {
      source: { filename: file.name, sha256, bytes: bytes.byteLength, mode },
      errors: validation.errors,
      warnings: validation.warnings,
      ignored_columns: validation.ignored_columns,
      preview: validation.rows.slice(0, 5).map((row) => ({
        row: row.row,
        external_id: row.external_id,
        category: row.category,
        question_type: row.question_type,
        stem: row.stem.slice(0, 160),
        status: row.status,
      })),
    }

    await prisma.importBatch.update({
      where: { id: batch.id },
      data: {
        status: 'VALIDATED',
        summary: report,
      },
    })

    await prisma.auditLog.create({
      data: {
        actor_id: guard.userId,
        action: 'IMPORT_VALIDATED',
        entity_type: 'ImportBatch',
        entity_id: batch.id,
        before_after: {
          mode,
          total_rows: validation.total,
          valid_rows: validation.rows.length,
          invalid_rows: validation.errors.length,
        },
      },
    })

    return NextResponse.json({
      batch: {
        id: batch.id,
        status: 'VALIDATED',
        mode,
        total_rows: validation.total,
        valid_rows: validation.rows.length,
        invalid_rows: validation.errors.length,
        idempotency_key: idempotencyKey,
      },
      report,
    })
  } catch (error) {
    console.error('Import dry-run error:', error)
    return NextResponse.json({ error: 'Gagal memproses file' }, { status: 500 })
  }
}
