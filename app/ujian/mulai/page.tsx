'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { sessionHeaders } from '@/lib/auth-client'

interface PackageItem {
  id: string
  code: string
  title: string
  question_count: number
  duration_seconds: number
  status: string
}

interface Quota {
  granted: number
  remaining: number
}

interface PaidQuota {
  active: number
  remaining: number | null
}

interface RunningAttempt {
  id: string
  ends_at: string | null
}

export default function MulaiUjianPage() {
  const [packages, setPackages] = useState<PackageItem[]>([])
  const [quota, setQuota] = useState<Quota | null>(null)
  const [paid, setPaid] = useState<PaidQuota | null>(null)
  const [running, setRunning] = useState<RunningAttempt | null>(null)
  const [userId, setUserId] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [starting, setStarting] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      const raw = localStorage.getItem('cpns_user')
      if (raw) setUserId(JSON.parse(raw)?.id || '')
    } catch {
      setUserId('')
    }
  }, [])

  useEffect(() => {
    if (!userId) {
      setLoaded(true)
      return
    }
    const load = async () => {
      try {
        const [pkgRes, attRes] = await Promise.all([
          fetch('/api/packages'),
          fetch('/api/attempts', { headers: sessionHeaders() }),
        ])
        if (pkgRes.ok) {
          const data = await pkgRes.json()
          setPackages(data.packages || [])
        }
        if (attRes.ok) {
          const data = await attRes.json()
          setQuota(data.quota ?? null)
          setPaid(data.paid ?? null)
          const started = (data.attempts || []).find(
            (a: { status: string }) => a.status === 'STARTED'
          )
          setRunning(started ? { id: started.id, ends_at: started.ends_at ?? null } : null)
        }
      } catch {
        setError('Gagal memuat paket. Periksa koneksi lalu muat ulang.')
      } finally {
        setLoaded(true)
      }
    }
    void load()
  }, [userId])

  const startExam = async (packageId: string, source: 'FREE' | 'PAID') => {
    setStarting(packageId)
    setError('')
    try {
      const res = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...sessionHeaders() },
        body: JSON.stringify({ packageId, source }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.code === 'FREE_QUOTA_EXHAUSTED') {
          setQuota((prev) => (prev ? { ...prev, remaining: 0 } : prev))
        }
        setError(data.error || 'Gagal memulai ujian')
        setStarting(null)
        return
      }
      window.location.href = `/ujian/${data.attempt.id}`
    } catch {
      setError('Gagal terhubung ke server')
      setStarting(null)
    }
  }

  if (loaded && !userId) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
        <div className="glass-panel p-8 text-center max-w-md">
          <h2 className="text-xl font-bold text-stone-900 mb-2">Anda belum masuk</h2>
          <p className="text-stone-600 text-sm mb-6">Masuk untuk memulai simulasi ujian.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/auth/login" className="btn btn-primary">Masuk</Link>
            <Link href="/auth/register" className="btn btn-outline">Daftar</Link>
          </div>
        </div>
      </div>
    )
  }

  const quotaEmpty = quota != null && quota.remaining <= 0
  const paidAvailable = paid != null && paid.active > 0 && (paid.remaining === null || paid.remaining > 0)

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="border-b border-stone-200 bg-white/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center gap-3">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-stone-800 tracking-tight min-w-0">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 via-brand-500 to-sky-800 text-[8px] font-black text-white">
              CAT
            </span>
            <span className="truncate">Simulasi Ujian</span>
          </Link>
          <Link href="/dashboard" className="btn btn-ghost text-sm shrink-0 whitespace-nowrap">
            ← Dashboard
          </Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <header className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 mb-2">Pilih Paket Simulasi</h1>
          <p className="text-stone-600 text-sm max-w-2xl">
            Peserta Free mendapat 10 soal campuran TWK, TIU, dan TKP. Peserta berbayar mengerjakan
            seluruh soal paket beserta pembahasannya. Jawaban tersimpan otomatis dan ujian ditutup
            sendiri saat waktu habis.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="badge badge-stone px-3 py-1">TWK</span>
            <span className="badge badge-stone px-3 py-1">TIU</span>
            <span className="badge badge-stone px-3 py-1">TKP</span>
            <span className="badge badge-stone px-3 py-1">Pilihan A–E</span>
            {quota && (
              <span className={`badge px-3 py-1 ${quotaEmpty ? 'badge-stone' : 'badge-emerald'}`}>
                Kuota Free: {quota.remaining} dari {quota.granted}
              </span>
            )}
            {paidAvailable && (
              <span className="badge badge-brand px-3 py-1">
                Berbayar: {paid?.remaining === null ? 'tak terbatas' : `${paid?.remaining} attempt`}
              </span>
            )}
          </div>
        </header>

        {running && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-amber-900">Ada ujian yang belum selesai</p>
              <p className="text-sm text-amber-800 mt-1">
                {running.ends_at
                  ? `Batas waktu: ${new Date(running.ends_at).toLocaleString('id-ID')}`
                  : 'Lanjutkan untuk menyelesaikan ujian ini.'}{' '}
                Kuota tidak terpakai lagi.
              </p>
            </div>
            <Link href={`/ujian/${running.id}`} className="btn btn-primary py-2.5 px-6 w-full sm:w-auto text-center">
              Lanjutkan ujian
            </Link>
          </div>
        )}

        {error && (
          <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {!loaded ? (
          <p className="text-stone-500 text-sm">Memuat paket...</p>
        ) : packages.length === 0 ? (
          <div className="glass-panel p-8 text-center">
            <p className="font-medium text-stone-800">Belum ada paket aktif</p>
            <p className="text-sm text-stone-500 mt-1">
              Paket ujian sedang disiapkan operator. Coba lagi nanti.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5 mb-10">
            {packages.map((pkg) => (
              <article key={pkg.id} className="glass-panel p-6 flex flex-col">
                <div className="flex justify-between items-start mb-3">
                  <span className="badge badge-stone font-mono">{pkg.code}</span>
                  <span className="text-xs text-stone-500">{Math.round(pkg.duration_seconds / 60)} menit</span>
                </div>
                <h2 className="font-semibold text-stone-900 mb-1">{pkg.title}</h2>
                <p className="text-sm text-stone-500 mb-5 flex-grow">
                  {pkg.question_count} soal · TWK, TIU, TKP · pilihan ganda A–E
                </p>
                <button
                  onClick={() => startExam(pkg.id, quotaEmpty ? 'PAID' : 'FREE')}
                  disabled={starting !== null || (quotaEmpty && !paidAvailable)}
                  className="btn btn-primary w-full py-3 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {starting === pkg.id
                    ? 'Menyiapkan ujian...'
                    : quotaEmpty
                      ? paidAvailable
                        ? 'Mulai dengan paket berbayar'
                        : 'Kuota gratis habis'
                      : 'Mulai ujian'}
                </button>
              </article>
            ))}
          </div>
        )}

        {quotaEmpty && (
          <div className="rounded-xl border border-stone-200 bg-white/70 px-4 py-3 mb-10 text-sm text-stone-600">
            <p>Kuota Free (1 attempt seumur hidup) sudah terpakai. Riwayat hasil tetap bisa dibuka dari dashboard.</p>
            <p className="mt-2">
              {paidAvailable ? (
                <>Paket berbayar Anda aktif; attempt berikutnya memakai kuota berbayar.</>
              ) : (
                <>
                  Butuh attempt lagi?{' '}
                  <Link href="/paket" className="text-accent-700 font-medium hover:text-accent-900">
                    Lihat paket berbayar
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
        )}

        <section className="glass-panel p-6">
          <h2 className="font-semibold text-stone-900 mb-2">Sebelum mulai</h2>
          <ul className="text-sm text-stone-600 space-y-1.5 list-disc pl-5">
            <li>Jangan menutup tab; timer berjalan di server dan tidak bertambah saat halaman dimuat ulang.</li>
            <li>Jawaban tersimpan setiap kali Anda memilih opsi, jadi aman berpindah soal.</li>
            <li>Ujian ditutup otomatis saat waktu habis; jawaban yang belum dipilih dihitung kosong.</li>
            <li>Akun terikat ke satu perangkat. Pindah perangkat memerlukan verifikasi OTP email.</li>
          </ul>
        </section>
      </div>
    </div>
  )
}
