'use client'

import Link from 'next/link'
import { useState } from 'react'
import { authHeaders } from '@/lib/auth-client'

interface ImportIssue {
  row: number | null
  column: string | null
  code: string
  message: string
}

interface PreviewRow {
  row: number
  external_id: string
  category: string
  question_type: string
  stem: string
  status: string
}

interface BatchInfo {
  id: string
  status: string
  mode: string
  total_rows: number
  valid_rows: number
  invalid_rows: number
  idempotency_key: string
}

interface UploadResult {
  batch: BatchInfo
  report: {
    errors?: ImportIssue[]
    warnings?: ImportIssue[]
    ignored_columns?: string[]
    preview?: PreviewRow[]
  }
  reused?: boolean
}

interface CommitResult {
  committed: boolean
  already_committed?: boolean
  outcome?: { created: number; updated: number; unchanged: number }
}

const MODE_LABEL: Record<string, string> = {
  CREATE_ONLY: 'Create-only',
  UPSERT: 'Upsert',
}

export default function AdminImportPage() {
  const [file, setFile] = useState<File | null>(null)
  const [mode, setMode] = useState<'CREATE_ONLY' | 'UPSERT'>('CREATE_ONLY')
  const [uploading, setUploading] = useState(false)
  const [committing, setCommitting] = useState(false)
  const [result, setResult] = useState<UploadResult | null>(null)
  const [committed, setCommitted] = useState<CommitResult | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const reset = () => {
    setFile(null)
    setResult(null)
    setCommitted(null)
    setError('')
    setMessage('')
  }

  const readError = async (res: Response, fallback: string) => {
    const data = await res.json().catch(() => ({}))
    const code = typeof data.code === 'string' ? ` (${data.code})` : ''
    return `${data.error || fallback}${code}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setUploading(true)
    setError('')
    setMessage('')
    setCommitted(null)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('mode', mode)
    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: authHeaders(),
        body: formData,
      })
      if (!res.ok) {
        setResult(null)
        setError(await readError(res, 'Gagal memvalidasi file'))
        return
      }
      const data = (await res.json()) as UploadResult
      setResult(data)
      setMessage(
        data.reused
          ? 'File ini sudah pernah divalidasi; menampilkan batch yang sama.'
          : 'Validasi selesai. Periksa laporan sebelum commit.'
      )
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setUploading(false)
    }
  }

  const handleCommit = async () => {
    if (!result) return
    setCommitting(true)
    setError('')
    try {
      const res = await fetch(`/api/import/${result.batch.id}/commit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({}),
      })
      if (!res.ok) {
        setError(await readError(res, 'Gagal commit import'))
        return
      }
      const data = (await res.json()) as CommitResult
      setCommitted(data)
      setMessage(
        data.already_committed
          ? 'Batch ini sudah pernah di-commit; tidak ada data yang ditulis ulang.'
          : 'Import berhasil di-commit.'
      )
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setCommitting(false)
    }
  }

  const errors = result?.report.errors ?? []
  const warnings = result?.report.warnings ?? []
  const preview = result?.report.preview ?? []
  const canCommit = result !== null && result.batch.invalid_rows === 0 && !committed

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-end gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-stone-900 mb-1">Import Soal</h1>
          <p className="text-stone-500 text-sm">
            Unggah CSV UTF-8, tinjau laporan validasi, lalu commit dalam satu transaksi atomik.
          </p>
        </div>
        <Link href="/admin" className="btn btn-outline shrink-0 px-4 py-2 text-sm">
          Kembali
        </Link>
      </div>

      {message && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {committed?.outcome && (
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { label: 'Soal dibuat', value: committed.outcome.created },
            { label: 'Versi diperbarui', value: committed.outcome.updated },
            { label: 'Tidak berubah', value: committed.outcome.unchanged },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-stone-500">{item.label}</p>
              <p className="text-2xl font-extrabold text-stone-900 mt-1">{item.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-stone-800 mb-5">1. Pilih file dan mode</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="import-file" className="label">
                  File soal
                </label>
                <input
                  id="import-file"
                  type="file"
                  accept=".csv,text/csv"
                  className="block w-full text-sm text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-stone-300 file:text-stone-700 hover:file:bg-stone-100"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] ?? null)
                    setResult(null)
                    setCommitted(null)
                  }}
                  required
                />
                <p className="text-xs text-stone-400 mt-1">
                  CSV UTF-8, pemisah koma, maksimal 10 MB dan 5.000 baris. Kutip ganda didukung.
                </p>
              </div>

              <fieldset>
                <legend className="label">Mode import</legend>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="mode"
                      value="CREATE_ONLY"
                      checked={mode === 'CREATE_ONLY'}
                      onChange={() => setMode('CREATE_ONLY')}
                      className="form-radio"
                    />
                    <span className="text-sm text-stone-700">Create-only (tolak external_id duplikat)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="mode"
                      value="UPSERT"
                      checked={mode === 'UPSERT'}
                      onChange={() => setMode('UPSERT')}
                      className="form-radio"
                    />
                    <span className="text-sm text-stone-700">Upsert (versi baru bila konten berubah)</span>
                  </label>
                </div>
              </fieldset>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={!file || uploading}
                  className="btn btn-primary px-5 py-2.5 disabled:opacity-50"
                >
                  {uploading ? 'Memvalidasi...' : 'Validasi (dry-run)'}
                </button>
                {result && (
                  <button type="button" onClick={reset} className="btn btn-outline px-4 py-2.5">
                    Unggah file lain
                  </button>
                )}
              </div>
            </form>
          </div>

          {result && (
            <div className="card">
              <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-stone-800">2. Tinjau dan commit</h2>
                  <p className="text-xs text-stone-500 mt-1 font-mono break-all">
                    batch {result.batch.id}
                  </p>
                </div>
                <span className="badge badge-stone">{MODE_LABEL[result.batch.mode] ?? result.batch.mode}</span>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { label: 'Total', value: result.batch.total_rows },
                  { label: 'Valid', value: result.batch.valid_rows },
                  { label: 'Invalid', value: result.batch.invalid_rows },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2">
                    <p className="text-xs text-stone-500">{item.label}</p>
                    <p className="text-lg font-semibold text-stone-900">{item.value}</p>
                  </div>
                ))}
              </div>

              {errors.length > 0 && (
                <div className="mb-5">
                  <p className="text-sm font-medium text-red-700 mb-2">Baris yang harus diperbaiki</p>
                  <div className="overflow-x-auto rounded-lg border border-red-200">
                    <table className="w-full text-xs min-w-[520px]">
                      <thead className="bg-red-50 text-left text-red-800">
                        <tr>
                          <th className="px-3 py-2 font-medium">Baris</th>
                          <th className="px-3 py-2 font-medium">Kolom</th>
                          <th className="px-3 py-2 font-medium">Kode</th>
                          <th className="px-3 py-2 font-medium">Pesan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {errors.slice(0, 100).map((issue, index) => (
                          <tr key={`${issue.row}-${issue.code}-${index}`} className="border-t border-red-100">
                            <td className="px-3 py-2 text-stone-700">{issue.row ?? '—'}</td>
                            <td className="px-3 py-2 text-stone-600">{issue.column ?? '—'}</td>
                            <td className="px-3 py-2 font-mono text-red-700">{issue.code}</td>
                            <td className="px-3 py-2 text-stone-700">{issue.message}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {errors.length > 100 && (
                    <p className="text-xs text-stone-500 mt-1">Menampilkan 100 kesalahan pertama.</p>
                  )}
                </div>
              )}

              {warnings.length > 0 && (
                <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                  <p className="text-sm font-medium text-amber-800 mb-1">Peringatan (tidak menghalangi commit)</p>
                  <ul className="text-xs text-amber-800 space-y-1 list-disc pl-4 max-h-32 overflow-y-auto">
                    {warnings.slice(0, 20).map((warning, index) => (
                      <li key={`${warning.row}-${warning.code}-${index}`}>
                        {warning.row ? `Baris ${warning.row}: ` : ''}
                        {warning.message} <span className="font-mono">({warning.code})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {preview.length > 0 && (
                <div className="mb-5">
                  <p className="text-sm font-medium text-stone-700 mb-2">Pratinjau baris valid</p>
                  <div className="overflow-x-auto rounded-lg border border-stone-200">
                    <table className="w-full text-xs min-w-[560px]">
                      <thead className="bg-stone-50 text-left text-stone-500">
                        <tr>
                          <th className="px-3 py-2 font-medium">Baris</th>
                          <th className="px-3 py-2 font-medium">External ID</th>
                          <th className="px-3 py-2 font-medium">Kategori</th>
                          <th className="px-3 py-2 font-medium">Stem</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.map((row) => (
                          <tr key={row.row} className="border-t border-stone-100">
                            <td className="px-3 py-2 text-stone-500">{row.row}</td>
                            <td className="px-3 py-2 font-mono text-stone-700">{row.external_id}</td>
                            <td className="px-3 py-2 text-stone-600">{row.category}</td>
                            <td className="px-3 py-2 text-stone-700">{row.stem}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleCommit}
                disabled={!canCommit || committing}
                className="btn btn-primary w-full py-3 disabled:opacity-50"
              >
                {committing
                  ? 'Menulis ke bank soal...'
                  : result.batch.invalid_rows > 0
                    ? 'Perbaiki baris invalid sebelum commit'
                    : committed
                      ? 'Sudah di-commit'
                      : 'Commit import'}
              </button>
              <p className="text-xs text-stone-500 mt-2">
                Commit bersifat atomik: satu baris gagal berarti tidak ada soal yang ditulis. Mengulang
                commit pada batch yang sama tidak menulis data ganda.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-stone-800 mb-3">Kolom yang dibaca</h3>
            <ul className="space-y-2 text-sm text-stone-600">
              <li>Wajib: <span className="font-mono text-xs">external_id</span>, <span className="font-mono text-xs">category</span>, <span className="font-mono text-xs">question_type</span>, <span className="font-mono text-xs">stem</span></li>
              <li>Opsi: <span className="font-mono text-xs">option_a</span> … <span className="font-mono text-xs">option_e</span> (minimal A dan B)</li>
              <li>SINGLE_CHOICE: <span className="font-mono text-xs">correct_option</span> (A–E)</li>
              <li>TKP: <span className="font-mono text-xs">score_a</span> … <span className="font-mono text-xs">score_e</span> (0–5)</li>
              <li>Opsional: <span className="font-mono text-xs">explanation</span>, <span className="font-mono text-xs">subtopic_code</span>, <span className="font-mono text-xs">status</span></li>
            </ul>
          </div>
          <div className="card p-6 border border-amber-100 bg-amber-50">
            <h3 className="text-sm font-semibold text-amber-800 mb-3">Perilaku commit</h3>
            <ul className="text-sm text-amber-700 space-y-2 leading-relaxed">
              <li>Create-only menolak seluruh batch bila ada external_id yang sudah ada.</li>
              <li>Upsert membuat versi baru hanya bila konten berubah; attempt lama tetap memakai versi lamanya.</li>
              <li>Soal baru masuk sebagai DRAFT kecuali kolom status diisi ACTIVE.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
