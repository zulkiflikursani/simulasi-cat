'use client'

import { useCallback, useEffect, useState } from 'react'
import { authHeaders } from '@/lib/auth-client'

interface Pkg {
  id: string
  code: string
  title: string
  status: string
  question_count: number
  question_total: number
  attempts: number
  duration_seconds: number
}

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: 'Aktif',
  DRAFT: 'Draft',
  ARCHIVED: 'Arsip',
}

export default function AdminPaketPage() {
  const [packages, setPackages] = useState<Pkg[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/packages', { headers: authHeaders() })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memuat paket')
      setPackages(data.packages || [])
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat paket')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const changeStatus = async (pkg: Pkg, status: string) => {
    setBusy(pkg.id)
    setError('')
    setMessage('')
    try {
      const res = await fetch('/api/admin/packages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ id: pkg.id, status }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Gagal mengubah paket')
      setMessage(`${pkg.code} → ${STATUS_LABEL[status] ?? status}`)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengubah paket')
    } finally {
      setBusy(null)
    }
  }

  const activeCount = packages.filter((p) => p.status === 'ACTIVE').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Kelola Paket</h1>
        <p className="text-sm text-stone-500 mt-1">
          {packages.length} paket · {activeCount} aktif. Hanya paket aktif yang muncul di katalog peserta.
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

      {loading ? (
        <p className="text-sm text-stone-500">Memuat paket...</p>
      ) : (
        <div className="rounded-xl border border-stone-200 bg-white overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead className="text-left text-xs uppercase tracking-wide text-stone-500 bg-stone-50">
              <tr>
                <th className="px-4 py-3 font-medium">Kode</th>
                <th className="px-4 py-3 font-medium">Judul</th>
                <th className="px-4 py-3 font-medium text-right">Soal</th>
                <th className="px-4 py-3 font-medium text-right">Durasi</th>
                <th className="px-4 py-3 font-medium text-right">Attempt</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg) => (
                <tr key={pkg.id} className="border-t border-stone-100">
                  <td className="px-4 py-3 font-mono text-xs text-stone-700">{pkg.code}</td>
                  <td className="px-4 py-3 text-stone-800">{pkg.title}</td>
                  <td className="px-4 py-3 text-right text-stone-600">{pkg.question_total}</td>
                  <td className="px-4 py-3 text-right text-stone-600">{Math.round(pkg.duration_seconds / 60)} mnt</td>
                  <td className="px-4 py-3 text-right text-stone-600">{pkg.attempts}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${
                        pkg.status === 'ACTIVE' ? 'badge-emerald' : 'badge-stone'
                      }`}
                    >
                      {STATUS_LABEL[pkg.status] ?? pkg.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      {pkg.status !== 'ACTIVE' && (
                        <button
                          onClick={() => changeStatus(pkg, 'ACTIVE')}
                          disabled={busy === pkg.id}
                          className="btn btn-primary text-xs py-1.5 px-3"
                        >
                          Aktifkan
                        </button>
                      )}
                      {pkg.status === 'ACTIVE' && (
                        <button
                          onClick={() => changeStatus(pkg, 'DRAFT')}
                          disabled={busy === pkg.id}
                          className="btn btn-outline text-xs py-1.5 px-3"
                        >
                          Nonaktifkan
                        </button>
                      )}
                      {pkg.status !== 'ARCHIVED' && (
                        <button
                          onClick={() => changeStatus(pkg, 'ARCHIVED')}
                          disabled={busy === pkg.id}
                          className="text-xs text-stone-500 hover:text-stone-800 px-2"
                        >
                          Arsipkan
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
