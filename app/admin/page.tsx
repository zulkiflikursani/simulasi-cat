'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { authHeaders } from '@/lib/auth-client'

interface Summary {
  stats: {
    users: number
    questions: number
    active_questions: number
    packages: number
    active_packages: number
    attempts: number
    attempts_7d: number
    device_switches_7d: number
  }
  recent_attempts: Array<{
    id: string
    status: string
    score: number | null
    source: string
    started_at: string
    user: { email: string } | null
    package: { code: string } | null
  }>
}

const STAT_LABELS: Array<{ key: keyof Summary['stats']; label: string; note: string }> = [
  { key: 'users', label: 'Pengguna', note: 'total akun terdaftar' },
  { key: 'active_questions', label: 'Soal aktif', note: 'dari seluruh bank soal' },
  { key: 'active_packages', label: 'Paket aktif', note: 'tampil di katalog peserta' },
  { key: 'attempts_7d', label: 'Ujian 7 hari', note: 'attempt dimulai' },
]

export default function AdminDashboardPage() {
  const [data, setData] = useState<Summary | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/summary', { headers: authHeaders() })
      .then(async (res) => {
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Gagal memuat')
        return res.json()
      })
      .then(setData)
      .catch((e) => setError(e.message))
  }, [])

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap justify-between items-end gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">Ringkasan Operasional</h1>
          <p className="text-sm text-stone-500 mt-1">Pantau bank soal, paket, pengguna, dan aktivitas ujian.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/paket" className="btn btn-primary text-sm py-2 px-4">Atur paket</Link>
          <Link href="/admin/soal" className="btn btn-outline text-sm py-2 px-4">Kelola soal</Link>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {!data ? (
        <p className="text-sm text-stone-500">Memuat ringkasan...</p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STAT_LABELS.map((s) => (
              <div key={s.key} className="rounded-xl border border-stone-200 bg-white p-5">
                <p className="text-xs uppercase tracking-wide text-stone-500">{s.label}</p>
                <p className="text-3xl font-extrabold text-stone-900 mt-2">{data.stats[s.key]}</p>
                <p className="text-xs text-stone-500 mt-1">{s.note}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-stone-500">Total soal</p>
              <p className="text-xl font-medium text-stone-900 mt-1">{data.stats.questions}</p>
              <p className="text-xs text-stone-500 mt-1">{data.stats.questions - data.stats.active_questions} belum aktif</p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-stone-500">Total paket</p>
              <p className="text-xl font-medium text-stone-900 mt-1">{data.stats.packages}</p>
              <p className="text-xs text-stone-500 mt-1">{data.stats.packages - data.stats.active_packages} nonaktif</p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-stone-500">Peralihan perangkat</p>
              <p className="text-xl font-medium text-stone-900 mt-1">{data.stats.device_switches_7d}</p>
              <p className="text-xs text-stone-500 mt-1">7 hari terakhir</p>
            </div>
          </div>

          <section className="rounded-xl border border-stone-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex justify-between items-center">
              <h2 className="text-sm font-semibold text-stone-900">Attempt terbaru</h2>
              <Link href="/admin/pengguna" className="text-xs text-brand-700 hover:text-brand-800">
                Lihat pengguna →
              </Link>
            </div>
            {data.recent_attempts.length === 0 ? (
              <p className="px-5 py-6 text-sm text-stone-500">Belum ada attempt.</p>
            ) : (
              <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wide text-stone-500 bg-stone-50">
                  <tr>
                    <th className="px-3 sm:px-5 py-2 font-medium">Peserta</th>
                    <th className="px-3 sm:px-5 py-2 font-medium hidden sm:table-cell">Paket</th>
                    <th className="px-3 sm:px-5 py-2 font-medium">Status</th>
                    <th className="px-3 sm:px-5 py-2 font-medium text-right">Skor</th>
                    <th className="px-3 sm:px-5 py-2 font-medium hidden sm:table-cell">Mulai</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent_attempts.map((a) => (
                    <tr key={a.id} className="border-t border-stone-100">
                      <td className="px-3 sm:px-5 py-2.5 text-stone-700 truncate max-w-[120px] sm:max-w-[220px]">{a.user?.email ?? '—'}</td>
                      <td className="px-3 sm:px-5 py-2.5 text-stone-600 hidden sm:table-cell">{a.package?.code ?? '—'}</td>
                      <td className="px-3 sm:px-5 py-2.5">
                        <span className="badge badge-stone">{a.status}</span>
                      </td>
                      <td className="px-3 sm:px-5 py-2.5 text-right font-medium text-stone-800">{a.score ?? '—'}</td>
                      <td className="px-3 sm:px-5 py-2.5 text-stone-500 text-xs hidden sm:table-cell">
                        {new Date(a.started_at).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
