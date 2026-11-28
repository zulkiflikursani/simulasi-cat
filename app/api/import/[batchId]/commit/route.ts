import fs from 'fs/promises'
import path from 'path'
import { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin'
import {
  ImportConflict,
  commitImportRows,
  isImportMode,
  parseImportCsv,
} from '@/lib/import'

/**
 * Commit import (PRD §9.4 langkah 8-10, AC-08/AC-09, Q-08/Q-09/Q-10):
 * - sumber dibaca ulang dari penyimpanan privat dan divalidasi ulang,
 * - penulisan soal + versi + opsi + status batch terjadi dalam satu transaksi,
 * - commit kedua pada batch yang sama bersifat idempoten (tidak menulis apa pun).
 */
export async function POST(req: Request, { params }: { params: Promise<{ batchId: string }> }) {
  const guard = await requireAdmin(req)
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status })
  }

  const { batchId } = await params

  try {
    const body = (await req.json().catch(() => ({}))) as { idempotency_key?: string }
    const batch = await prisma.importBatch.findUnique({ where: { id: batchId } })
    if (!batch) {
      return NextResponse.json({ error: 'Batch import tidak ditemukan' }, { status: 404 })
    }

    if (batch.status === 'COMMITTED') {
      return NextResponse.json({
        already_committed: true,
        batch: {
          id: batch.id,
          status: batch.status,
          committed_at: batch.committed_at,
          summary: batch.summary,
        },
      })
    }

    if (batch.status !== 'VALIDATED') {
      return NextResponse.json(
        { error: `Batch berstatus ${batch.status} tidak dapat di-commit`, code: 'BATCH_NOT_COMMITTABLE' },
        { status: 409 }
      )
    }

    if (batch.actor_id !== guard.userId) {
      return NextResponse.json(
        { error: 'Batch ini milik operator lain', code: 'BATCH_NOT_COMMITTABLE' },
        { status: 403 }
      )
    }

    const providedKey = (body.idempotency_key ?? '').trim()
    if (providedKey && batch.idempotency_key !== `admin:${providedKey}`) {
      return NextResponse.json(
        { error: 'Idempotency key tidak cocok dengan batch ini', code: 'IDEMPOTENCY_KEY_MISMATCH' },
        { status: 409 }
      )
    }

    if (!isImportMode(batch.mode)) {
      return NextResponse.json(
        { error: 'Mode batch tidak dikenal', code: 'INVALID_MODE' },
        { status: 409 }
      )
    }

    const mode = batch.mode

    let text: string
    try {
      const bytes = await fs.readFile(path.join(process.cwd(), batch.file_key))
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    } catch {
      return NextResponse.json(
        {
          error: 'File sumber batch tidak ditemukan. Unggah ulang file yang sama.',
          code: 'IMPORT_SOURCE_MISSING',
        },
        { status: 409 }
      )
    }

    const validation = parseImportCsv(text)
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.message, code: validation.code, invalid_rows: validation.issues },
        { status: 409 }
      )
    }

    if (validation.errors.length > 0) {
      await prisma.importBatch.update({
        where: { id: batch.id },
        data: {
          valid_rows: validation.rows.length,
          invalid_rows: validation.errors.length,
          total_rows: validation.total,
          summary: {
            ...(typeof batch.summary === 'object' && batch.summary !== null ? batch.summary : {}),
            errors: validation.errors,
            warnings: validation.warnings,
          },
        },
      })
      return NextResponse.json(
        {
          error: 'Masih ada baris tidak valid; tidak ada soal yang ditulis',
          code: 'IMPORT_HAS_INVALID_ROWS',
          invalid_rows: validation.errors,
        },
        { status: 409 }
      )
    }

    const outcome = await prisma.$transaction(async (tx) => {
      // CAS status: hanya satu commit yang boleh jalan untuk batch ini.
      const claimed = await tx.importBatch.updateMany({
        where: { id: batch.id, status: 'VALIDATED' },
        data: { status: 'COMMITTED', committed_at: new Date() },
      })
      if (claimed.count !== 1) {
        throw new ImportConflict('BATCH_NOT_COMMITTABLE', [], 'Batch sudah diproses')
      }

      const result = await commitImportRows(tx, validation.rows, mode)

      await tx.importBatch.update({
        where: { id: batch.id },
        data: {
          total_rows: validation.total,
          valid_rows: validation.rows.length,
          invalid_rows: 0,
          summary: {
            ...(typeof batch.summary === 'object' && batch.summary !== null ? batch.summary : {}),
            errors: [],
            warnings: validation.warnings,
            committed: result,
          },
        },
      })

      await tx.auditLog.create({
        data: {
          actor_id: guard.userId,
          action: 'IMPORT_COMMITTED',
          entity_type: 'ImportBatch',
          entity_id: batch.id,
          before_after: {
            mode,
            created: result.created,
            updated: result.updated,
            unchanged: result.unchanged,
          },
        },
      })

      return result
    })

    return NextResponse.json({
      committed: true,
      batch: {
        id: batch.id,
        status: 'COMMITTED',
        mode,
        total_rows: validation.total,
        valid_rows: validation.rows.length,
        invalid_rows: 0,
      },
      outcome,
    })
  } catch (error) {
    if (error instanceof ImportConflict) {
      const status = error.code === 'BATCH_NOT_COMMITTABLE' ? 409 : 409
      return NextResponse.json(
        { error: error.message, code: error.code, invalid_rows: error.issues },
        { status }
      )
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json(
        {
          error: 'Data berubah saat commit. Muat ulang batch lalu ulangi.',
          code: 'CONCURRENT_MODIFICATION',
        },
        { status: 409 }
      )
    }
    console.error('Import commit error:', error)
    return NextResponse.json({ error: 'Gagal commit import' }, { status: 500 })
  }
}
