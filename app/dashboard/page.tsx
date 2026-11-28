'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { sessionHeaders } from '@/lib/auth-client'

const FINISHED_STATUSES = new Set(['SUBMITTED', 'AUTO_SUBMITTED', 'EXPIRED'])

function statusLabel(status: string): { text: string; cls: string } {
  if (status === 'STARTED') return { text: 'Berlangsung', cls: 'badge-amber' }
  if (status === 'AUTO_SUBMITTED') return { text: 'Waktu habis', cls: 'badge-stone' }
  if (status === 'EXPIRED') return { text: 'Kedaluwarsa', cls: 'badge-stone' }
  return { text: 'Selesai', cls: 'badge-emerald' }
}

interface Package {
  id: string
  code: string
  title: string
  question_count: number
  duration_seconds: number
}

interface Attempt {
  id: string
  package_code: string | null
  package_title: string | null
  status: string
  score: number | null
  started_at: string
}

export default function DashboardPage() {
  const [userId, setUserId] = useState('')
  const [userName, setUserName] = useState('')
  const [packages, setPackages] = useState<Package[]>([])
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [quota, setQuota] = useState<{ granted: number; remaining: number } | null>(null)
  const [paid, setPaid] = useState<{ active: number; remaining: number | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [notAuthed, setNotAuthed] = useState(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      let uid = ''
      try {
        const raw = localStorage.getItem('cpns_user')
        if (raw) {
          const user = JSON.parse(raw)
          uid = user.id || ''
          setUserName(user.name || user.email || 'Peserta')
        }
      } catch {
        // abaikan
      }
      setUserId(uid)
      if (!uid) {
        setNotAuthed(true)
        setLoading(false)
        return
      }
      try {
        const [pkgRes, attRes] = await Promise.all([
          fetch('/api/packages'),
          fetch(`/api/attempts?userId=${encodeURIComponent(uid)}`, { headers: sessionHeaders() }),
        ])
        if (cancelled) return
        if (pkgRes.ok) {
          const data = await pkgRes.json()
          setPackages(data.packages || [])
        }
        if (attRes.ok) {
          const data = await attRes.json()
          setAttempts(data.attempts || [])
          setQuota(data.quota || null)
          setPaid(data.paid || null)
        }
      } catch (e) {
        console.error('Gagal memuat dashboard:', e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const logout = () => {
    localStorage.removeItem('cpns_user')
    localStorage.removeItem('cpns_token')
    window.location.href = '/'
  }

  if (notAuthed) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center px-6">
        <div className="glass-panel p-8 text-center max-w-md">
          <h2 className="text-xl font-bold text-stone-900 mb-2">Anda belum masuk</h2>
          <p className="text-stone-600 text-sm mb-6">Silakan masuk untuk melihat dashboard simulasi.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/auth/login" className="btn btn-primary">Masuk</Link>
            <Link href="/auth/register" className="btn btn-outline">Daftar</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <nav className="border-b border-white/60 bg-white/60 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center gap-2">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-stone-800 tracking-tight text-base sm:text-xl min-w-0"
          >
            <span className="w-8 h-8 shrink-0 rounded-xl bg-gradient-to-r from-amber-600 to-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">
              CAT
            </span>
            <span className="whitespace-nowrap">CAT CPNS</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link
              href="/paket"
              className="text-xs sm:text-sm font-medium text-amber-700 hover:text-amber-800 whitespace-nowrap"
            >
              Paket Berbayar
            </Link>
            <span className="hidden lg:block text-sm text-stone-500">Halo, {userName}</span>
            <button onClick={logout} className="btn btn-outline text-xs sm:text-sm px-3 sm:px-4 py-2">
              Keluar
            </button>
          </div>
        </div>
      </nav>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 mb-1">
            Dashboard Simulasi
          </h1>
          <p className="text-stone-500">
            Kelola kuota, paket simulasi, dan riwayat ujian Anda.
          </p>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-8 sm:mb-10">
          <div className="glass-panel p-6">
            <h3 className="text-sm font-medium text-stone-500 mb-1 tracking-wider uppercase">Kuota Gratis</h3>
            <div className="text-3xl font-bold text-stone-800 mb-2">
              {loading ? '...' : `${quota?.remaining ?? 0} attempt`}
            </div>
            <p className="text-xs text-stone-500 mt-2">
              {quota ? `${quota.remaining} dari ${quota.granted} attempt tersisa` : '1 attempt seumur hidup akun'}
            </p>
          </div>
          <div className="glass-panel p-6">
            <h3 className="text-sm font-medium text-stone-500 mb-1 tracking-wider uppercase">Paket Tersedia</h3>
            <div className="text-3xl font-bold text-stone-800 mb-2">
              {loading ? '...' : packages.length}
            </div>
            <p className="text-xs text-stone-500 mt-2">Simulasi siap diikuti</p>
          </div>
          <div className="glass-panel p-6">
            <h3 className="text-sm font-medium text-stone-500 mb-1 tracking-wider uppercase">Kuota Berbayar</h3>
            <div className="text-3xl font-bold text-stone-800 mb-2">
              {loading
                ? '...'
                : paid && paid.active > 0
                  ? paid.remaining === null
                    ? 'Tak terbatas'
                    : `${paid.remaining} attempt`
                  : 'Belum ada'}
            </div>
            <p className="text-xs text-stone-500 mt-2">
              <Link href="/paket" className="text-amber-700 hover:text-amber-800">
                {paid && paid.active > 0 ? 'Perpanjang paket' : 'Beli paket berbayar'}
              </Link>
            </p>
          </div>
          <div className="glass-panel p-6">
            <h3 className="text-sm font-medium text-stone-500 mb-1 tracking-wider uppercase">Riwayat Ujian</h3>
            <div className="text-3xl font-bold text-stone-800 mb-2">
              {loading ? '...' : attempts.filter((a) => FINISHED_STATUSES.has(a.status)).length}
            </div>
            <p className="text-xs text-stone-500 mt-2">Attempt yang telah selesai</p>
          </div>
        </div>

        {/* Paket simulasi */}
        <section className="mb-12">
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-xl font-bold text-stone-900">Paket Simulasi Tersedia</h2>
            <Link href="/ujian/mulai" className="text-sm font-medium text-amber-600 hover:text-amber-700">
              Pilih paket →
            </Link>
          </div>
          {loading ? (
            <div className="glass-panel p-8 text-center text-stone-500">Memuat...</div>
          ) : packages.length === 0 ? (
            <div className="glass-panel p-8 text-center text-stone-500">Belum ada paket tersedia.</div>
          ) : (
            <div className="grid md:grid-cols-3 gap-5">
              {packages.map((pkg) => (
                <div key={pkg.id} className="card-hover group relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 pointer-events-none">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="badge badge-stone">{pkg.code}</span>
                    <span className="text-sm text-stone-400">{Math.round(pkg.duration_seconds / 60)} menit</span>
                  </div>
                  <h3 className="font-semibold text-stone-800 mb-2 group-hover:text-amber-600 transition-colors">
                    {pkg.title}
                  </h3>
                  <p className="text-sm text-stone-500 mb-5">
                    {pkg.question_count} soal · gabungan TWK, TIU, dan TKP
                  </p>
                  <Link
                    href="/ujian/mulai"
                    className="w-full btn btn-primary py-3 text-sm font-semibold group-hover:shadow-lg transition-shadow"
                  >
                    Mulai Simulasi
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Riwayat ujian */}
        {attempts.length > 0 && (
          <section className="glass-panel p-8">
            <h2 className="text-xl font-bold text-stone-900 mb-4">Riwayat Ujian</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500">
                    <th className="pb-3 pr-3 font-medium">Paket</th>
                    <th className="pb-3 pr-3 font-medium">Status</th>
                    <th className="pb-3 pr-3 font-medium text-right">Skor</th>
                    <th className="pb-3 font-medium">Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((att) => (
                    <tr key={att.id} className="border-b border-stone-100 hover:bg-stone-50/50 transition-colors">
                      <td className="py-3 pr-3 text-stone-700">{att.package_code}</td>
                      <td className="py-3 pr-3 text-stone-700">
                        <span className={`badge ${statusLabel(att.status).cls}`}>
                          {statusLabel(att.status).text}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-stone-700 text-right font-medium">
                        {att.score ?? '—'}
                      </td>
                      <td className="py-3 text-stone-500 whitespace-nowrap">
                        {new Date(att.started_at).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
