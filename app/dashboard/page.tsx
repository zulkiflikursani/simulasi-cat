'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, CreditCard, History, Layers, Sparkles, Ticket, XCircle } from 'lucide-react'
import { sessionHeaders } from '@/lib/auth-client'
import { formatRentang, ringkasDariDaftar } from '@/lib/ringkasan-paket'
import {
  NATIONAL_SKD_PASSING_GRADE,
  SKD_CATEGORIES,
  evaluatePassingGrade,
  type CategoryVerdict,
  type SkdCategory,
} from '@/lib/passing-grade'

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
  // Ringkasan ambang batas SKD dari attempt terakhir yang sudah dinilai.
  const [skd, setSkd] = useState<{
    attemptId: string
    code: string
    passed: boolean
    partial: boolean
    categories: CategoryVerdict[]
  } | null>(null)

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

          // Ambil detail attempt selesai terakhir untuk menghitung status SKD.
          const finished = (data.attempts || []).find((att: Attempt) => FINISHED_STATUSES.has(att.status))
          if (finished) {
            const detailRes = await fetch(`/api/attempts/${finished.id}`, { headers: sessionHeaders() })
            if (detailRes.ok && !cancelled) {
              const detail = await detailRes.json()
              const verdict = evaluatePassingGrade(
                detail.attempt?.results?.breakdown_json,
                detail.attempt?.package?.scoring_config
              )
              if (verdict && !cancelled) {
                setSkd({
                  attemptId: finished.id,
                  code: detail.attempt?.package?.code ?? finished.package_code ?? '',
                  passed: verdict.passed,
                  partial: verdict.partial,
                  categories: verdict.categories.filter((category) => category.evaluated),
                })
              }
            }
          }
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
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
        <div className="glass-panel p-8 text-center max-w-md">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-black tracking-tight text-stone-900 mb-2">Anda belum masuk</h2>
          <p className="text-stone-500 text-sm mb-6">Silakan masuk untuk melihat dashboard simulasi.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/auth/login" className="btn btn-primary">
              Masuk
            </Link>
            <Link href="/auth/register" className="btn btn-outline">
              Daftar
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const quotaRemaining = quota?.remaining ?? 0
  const quotaGranted = quota?.granted ?? 0
  const quotaPercent = quotaGranted > 0 ? Math.round((quotaRemaining / quotaGranted) * 100) : 0
  const finishedCount = attempts.filter((a) => FINISHED_STATUSES.has(a.status)).length
  // Ikuti katalog aktif: jangan menyebut jumlah soal yang belum tersedia.
  const labelSoal = formatRentang(ringkasDariDaftar(packages).soal)

  const paidValue = (() => {
    if (loading) return '...'
    if (!paid || paid.active === 0) return 'Belum ada'
    return paid.remaining === null ? 'Tak terbatas' : `${paid.remaining} attempt`
  })()

  const skdRows: Array<{
    category: SkdCategory
    score: number | null
    threshold: number
    passed: boolean
    gap: number
  }> = skd
    ? skd.categories.map((category) => ({
        category: category.category,
        score: category.score,
        threshold: category.threshold,
        passed: category.passed,
        gap: category.gap,
      }))
    : SKD_CATEGORIES.map((category) => ({
        category,
        score: null,
        threshold: NATIONAL_SKD_PASSING_GRADE[category],
        passed: false,
        gap: 0,
      }))

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 font-bold tracking-tight text-stone-900">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 via-brand-500 to-sky-800 text-[9px] font-black text-white">
              CAT
            </span>
            <span className="truncate text-base sm:text-lg">CAT CPNS</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/materi"
              className="hidden whitespace-nowrap text-sm font-semibold text-brand-700 hover:text-brand-900 sm:block"
            >
              Modul Belajar
            </Link>
            <Link
              href="/paket"
              className="hidden whitespace-nowrap text-sm font-semibold text-brand-700 hover:text-brand-900 sm:block"
            >
              Paket Berbayar
            </Link>
            <span className="hidden max-w-[180px] truncate text-sm text-stone-500 lg:block">
              Halo, {userName}
            </span>
            <button onClick={logout} className="btn btn-outline px-3 py-2 text-xs sm:text-sm">
              Keluar
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <header className="mb-8 sm:mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
            Simulasi CAT CPNS
          </span>
          <h1 className="mt-4 text-3xl font-black leading-[1.05] tracking-[-0.03em] text-stone-900 sm:text-4xl lg:text-5xl">
            Halo, {userName.split(' ')[0]}.
            <br className="hidden sm:block" /> Siap taklukkan SKD hari ini?
          </h1>
          <p className="mt-3 max-w-xl text-sm text-stone-500 sm:text-base">
            Kelola kuota, ikuti simulasi SKD{labelSoal ? ` ${labelSoal} soal` : ''}, dan pantau
            perkembangan skor Anda dalam satu tempat.
          </p>
        </header>

        <section className="mb-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-panel">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <Ticket className="h-5 w-5" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">Kuota Gratis</p>
            <p className="mt-1 text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
              {loading ? '...' : `${quotaRemaining} attempt`}
            </p>
            <p className="mt-2 text-xs text-stone-500">
              {quota ? `${quotaRemaining} dari ${quotaGranted} attempt tersisa` : '1 attempt seumur hidup akun'}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-panel">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <Layers className="h-5 w-5" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">Paket Tersedia</p>
            <p className="mt-1 text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
              {loading ? '...' : packages.length}
            </p>
            <p className="mt-2 text-xs text-stone-500">Simulasi siap diikuti</p>
          </div>

          <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-panel">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-50 text-accent-700">
              <CreditCard className="h-5 w-5" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">Kuota Berbayar</p>
            <p className="mt-1 text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">{paidValue}</p>
            <p className="mt-2 text-xs">
              <Link href="/paket" className="font-semibold text-brand-700 hover:text-brand-900">
                {paid && paid.active > 0 ? 'Perpanjang paket' : 'Beli paket berbayar'}
              </Link>
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-panel">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-stone-100 text-stone-700">
              <History className="h-5 w-5" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">Riwayat Ujian</p>
            <p className="mt-1 text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
              {loading ? '...' : finishedCount}
            </p>
            <p className="mt-2 text-xs text-stone-500">Attempt yang telah selesai</p>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-stat sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">
                Ambang batas SKD
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                {skd
                  ? `Skor terakhir paket ${skd.code} dibandingkan ambang batas paketnya.`
                  : 'Belum ada hasil ujian. Ambang batas resmi SKD: TWK 65 · TIU 80 · TKP 166 (30/35/45 soal).'}
              </p>
            </div>
            {skd ? (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    skd.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                  }`}
                >
                  {skd.passed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {skd.passed ? 'Lulus' : 'Belum lulus'}
                </span>
                <Link
                  href={`/hasil/${skd.attemptId}`}
                  className="text-xs font-semibold text-accent-700 hover:text-accent-900"
                >
                  Lihat pembahasan
                </Link>
              </div>
            ) : (
              <Link href="/ujian/mulai" className="text-xs font-semibold text-brand-700 hover:text-brand-900">
                Mulai simulasi
              </Link>
            )}
          </div>

          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            {skdRows.map((row) => {
              const ratio =
                row.score === null ? 0 : Math.min(100, Math.round((row.score / row.threshold) * 100))
              return (
                <div
                  key={row.category}
                  className="rounded-xl border border-stone-200/80 bg-stone-50 px-3 py-2.5"
                >
                  <div className="flex items-baseline justify-between text-xs font-semibold">
                    <dt className="text-stone-700">{row.category}</dt>
                    <dd
                      className={
                        row.score === null
                          ? 'text-stone-400'
                          : row.passed
                            ? 'text-emerald-700'
                            : 'text-red-600'
                      }
                    >
                      {row.score ?? '—'}
                      <span className="font-normal text-stone-400"> / {row.threshold}</span>
                    </dd>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
                    <div
                      className={`h-full rounded-full ${
                        row.score === null ? '' : row.passed ? 'bg-emerald-500' : 'bg-red-400'
                      }`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-stone-500">
                    {row.score === null
                      ? 'Belum dinilai'
                      : row.passed
                        ? `Aman ${row.score - row.threshold} poin`
                        : `Kurang ${row.gap} poin`}
                  </p>
                </div>
              )
            })}
          </dl>

          {skd?.partial ? (
            <p className="mt-3 text-[11px] text-stone-500">
              Kategori yang tidak ada pada ujian terakhir tidak dinilai.
            </p>
          ) : null}
        </section>

        <section className="relative mb-10 overflow-hidden rounded-2xl border border-stone-200 bg-white p-6 shadow-stat sm:p-9">
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-lg">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-700">Rencana berikutnya</p>
              <h2 className="mt-2 text-2xl font-black leading-tight tracking-[-0.02em] sm:text-3xl">
                {quotaRemaining > 0
                  ? `Anda punya ${quotaRemaining} tryout gratis untuk dicoba.`
                  : paid && paid.active > 0
                    ? 'Kuota berbayar Anda siap dipakai.'
                    : 'Buka akses semua paket simulasi.'}
              </h2>
              <p className="mt-2 text-sm text-stone-600">
                {quotaRemaining > 0
                  ? 'Gunakan satu attempt untuk mengukur posisi awal Anda, lalu bandingkan hasilnya di riwayat.'
                  : 'Setiap paket mengikuti komposisi SKD dengan pembahasan lengkap.'}
              </p>
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">
                  <span>Kuota gratis terpakai</span>
                  <span>{quotaGranted - quotaRemaining}/{quotaGranted || 1}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-500 transition-all duration-700"
                    style={{ width: `${quotaGranted ? Math.max(4, 100 - quotaPercent) : 0}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              <Link
                href="/ujian/mulai"
                className="btn btn-primary px-6 py-3 text-sm font-bold"
              >
                Mulai Simulasi
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/paket" className="text-center text-xs font-semibold text-accent-700 hover:text-accent-900">
                atau lihat paket berbayar
              </Link>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-black tracking-tight text-stone-900 sm:text-2xl">
                Paket Simulasi Tersedia
              </h2>
              <p className="mt-1 text-sm text-stone-500">Pilih paket, kerjakan soalnya, lihat pembahasan.</p>
            </div>
            <Link
              href="/ujian/mulai"
              className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900 sm:flex"
            >
              Pilih paket <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="glass-panel p-8 text-center text-stone-500">Memuat...</div>
          ) : packages.length === 0 ? (
            <div className="glass-panel p-8 text-center text-stone-500">Belum ada paket tersedia.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
              {packages.map((pkg) => (
                <article key={pkg.id} className="card-hover group flex flex-col">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                      {pkg.code}
                    </span>
                    <span className="text-xs font-medium text-stone-400">
                      {Math.round(pkg.duration_seconds / 60)} menit
                    </span>
                  </div>
                  <h3 className="mb-2 text-base font-bold tracking-tight text-stone-900 transition-colors group-hover:text-brand-700">
                    {pkg.title}
                  </h3>
                  <p className="mb-5 text-sm text-stone-500">
                    {pkg.question_count} soal · gabungan TWK, TIU, dan TKP
                  </p>
                  <Link href="/ujian/mulai" className="btn btn-primary mt-auto w-full py-3 text-sm">
                    Mulai Simulasi
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {attempts.length > 0 && (
          <section className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-panel sm:p-8">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-black tracking-tight text-stone-900">Riwayat Ujian</h2>
              <span className="badge badge-brand">{attempts.length} attempt</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-[11px] uppercase tracking-[0.12em] text-stone-500">
                    <th className="pb-3 pr-3 font-bold">Paket</th>
                    <th className="pb-3 pr-3 font-bold">Status</th>
                    <th className="pb-3 pr-3 text-right font-bold">Skor</th>
                    <th className="pb-3 font-bold">Tanggal</th>
                    <th className="pb-3 pl-3 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((att) => (
                    <tr key={att.id} className="border-b border-stone-100 transition-colors last:border-0 hover:bg-stone-50/70">
                      <td className="py-3 pr-3 font-medium text-stone-800">{att.package_code}</td>
                      <td className="py-3 pr-3">
                        <span className={`badge ${statusLabel(att.status).cls}`}>
                          {statusLabel(att.status).text}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-right font-bold text-stone-900">{att.score ?? '—'}</td>
                      <td className="whitespace-nowrap py-3 text-stone-500">
                        {new Date(att.started_at).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        {FINISHED_STATUSES.has(att.status) ? (
                          <Link
                            href={`/hasil/${att.id}`}
                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
                          >
                            Lihat hasil
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <Link
                            href={`/ujian/${att.id}`}
                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-accent-700 transition-colors hover:border-accent-300 hover:bg-accent-50"
                          >
                            Lanjutkan
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
