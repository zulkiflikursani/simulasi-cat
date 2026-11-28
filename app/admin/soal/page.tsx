'use client'

import { useCallback, useEffect, useState } from 'react'
import { authHeaders } from '@/lib/auth-client'

interface QuestionItem {
  id: string
  external_id: string
  category: string
  subtopic_code: string | null
  question_type: string
  status: string
  current_version: { id: string; stem: string; explanation: string | null } | null
}

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: 'Aktif',
  DRAFT: 'Draft',
  ARCHIVED: 'Arsip',
}

export default function AdminSoalPage() {
  const [items, setItems] = useState<QuestionItem[]>([])
  const [total, setTotal] = useState(0)
  const [counts, setCounts] = useState<Array<{ status: string; count: number }>>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [q, setQ] = useState('')
  const [appliedQ, setAppliedQ] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (appliedQ) params.set('q', appliedQ)
      if (category) params.set('category', category)
      if (status) params.set('status', status)
      const res = await fetch(`/api/admin/questions?${params}`, { headers: authHeaders() })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memuat soal')
      setItems(data.items || [])
      setTotal(data.total || 0)
      setPageSize(data.page_size || 25)
      setCounts(data.status_counts || [])
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat soal')
    } finally {
      setLoading(false)
    }
  }, [page, appliedQ, category, status])

  useEffect(() => {
    void load()
  }, [load])

  const changeStatus = async (item: QuestionItem, next: string) => {
    setBusy(item.id)
    setMessage('')
    setError('')
    try {
      const res = await fetch('/api/admin/questions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ id: item.id, status: next }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Gagal mengubah status')
      setMessage(`${item.external_id} → ${STATUS_LABEL[next] ?? next}`)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengubah status')
    } finally {
      setBusy(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">Kelola Soal</h1>
        <p className="text-sm text-stone-500 mt-1">
          {total} soal cocok dengan filter ·{' '}
          {counts.map((c) => `${STATUS_LABEL[c.status] ?? c.status} ${c.count}`).join(' · ')}
        </p>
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

      <form
        className="rounded-xl border border-stone-200 bg-white p-4 flex flex-wrap gap-3 items-end"
        onSubmit={(e) => {
          e.preventDefault()
          setPage(1)
          setAppliedQ(q.trim())
        }}
      >
        <div className="flex-1 min-w-[200px]">
          <label htmlFor="q" className="label text-xs">Cari ID atau teks soal</label>
          <input
            id="q"
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="TWK-0001 atau kata kunci"
          />
        </div>
        <div>
          <label htmlFor="category" className="label text-xs">Kategori</label>
          <select id="category" className="input" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1) }}>
            <option value="">Semua</option>
            <option value="TWK">TWK</option>
            <option value="TIU">TIU</option>
            <option value="TKP">TKP</option>
          </select>
        </div>
        <div>
          <label htmlFor="status" className="label text-xs">Status</label>
          <select id="status" className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
            <option value="">Semua</option>
            <option value="ACTIVE">Aktif</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Arsip</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary text-sm py-2.5">Terapkan</button>
      </form>

      {loading ? (
        <p className="text-sm text-stone-500">Memuat soal...</p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">
          Tidak ada soal yang cocok.
        </p>
      ) : (
        <>
        <div className="xl:hidden space-y-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-stone-200 bg-white p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="font-mono text-xs text-stone-700 break-all">{item.external_id}</p>
                <span
                  className={`badge shrink-0 ${item.status === 'ACTIVE' ? 'badge-emerald' : 'badge-stone'}`}
                >
                  {STATUS_LABEL[item.status] ?? item.status}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                {item.category} · {item.subtopic_code ?? item.question_type}
              </p>
              <p className="text-sm text-stone-700 line-clamp-3">{item.current_version?.stem ?? '—'}</p>
              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                {item.status !== 'ACTIVE' && (
                  <button
                    onClick={() => changeStatus(item, 'ACTIVE')}
                    disabled={busy === item.id}
                    className="font-medium text-emerald-700 hover:text-emerald-800"
                  >
                    Aktifkan
                  </button>
                )}
                {item.status !== 'DRAFT' && (
                  <button
                    onClick={() => changeStatus(item, 'DRAFT')}
                    disabled={busy === item.id}
                    className="text-stone-600 hover:text-stone-900"
                  >
                    Jadikan draft
                  </button>
                )}
                {item.status !== 'ARCHIVED' && (
                  <button
                    onClick={() => changeStatus(item, 'ARCHIVED')}
                    disabled={busy === item.id}
                    className="text-stone-500 hover:text-stone-800"
                  >
                    Arsipkan
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="hidden xl:block rounded-xl border border-stone-200 bg-white overflow-x-auto">
          <table className="w-full text-sm min-w-[820px]">
            <thead className="text-left text-xs uppercase tracking-wide text-stone-500 bg-stone-50">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Soal</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-stone-100 align-top">
                  <td className="px-4 py-3 font-mono text-xs text-stone-700 break-all max-w-[250px]">{item.external_id}</td>
                  <td className="px-4 py-3 text-stone-600 whitespace-nowrap">
                    {item.category}
                    <span className="block text-xs text-stone-400">{item.subtopic_code ?? item.question_type}</span>
                  </td>
                  <td className="px-4 py-3 text-stone-700 max-w-[420px]">
                    <span className="line-clamp-2">{item.current_version?.stem ?? '—'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${item.status === 'ACTIVE' ? 'badge-emerald' : 'badge-stone'}`}>
                      {STATUS_LABEL[item.status] ?? item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3 justify-end whitespace-nowrap">
                      {item.status !== 'ACTIVE' && (
                        <button
                          onClick={() => changeStatus(item, 'ACTIVE')}
                          disabled={busy === item.id}
                          className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
                        >
                          Aktifkan
                        </button>
                      )}
                      {item.status !== 'DRAFT' && (
                        <button
                          onClick={() => changeStatus(item, 'DRAFT')}
                          disabled={busy === item.id}
                          className="text-xs text-stone-600 hover:text-stone-900"
                        >
                          Draft
                        </button>
                      )}
                      {item.status !== 'ARCHIVED' && (
                        <button
                          onClick={() => changeStatus(item, 'ARCHIVED')}
                          disabled={busy === item.id}
                          className="text-xs text-stone-500 hover:text-stone-800"
                        >
                          Arsip
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <div className="flex items-center justify-between text-sm">
        <span className="text-stone-500">Halaman {page} dari {totalPages}</span>
        <div className="flex gap-2">
          <button
            className="btn btn-outline text-sm py-2"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Sebelumnya
          </button>
          <button
            className="btn btn-outline text-sm py-2"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  )
}
