'use client'

import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Clock, Lock, ShieldCheck } from 'lucide-react'
import { MateriGambar } from '@/components/MateriGambar'
import { sessionHeaders } from '@/lib/auth-client'

type MateriBlok =
  | { tipe: 'paragraf'; teks: string }
  | { tipe: 'poin'; butir: string[] }
  | { tipe: 'catatan'; judul: string; teks: string }
  | { tipe: 'tabel'; kepala: string[]; baris: string[][] }
  | { tipe: 'contoh'; soal: string; pembahasan: string }
  | { tipe: 'gambar'; berkas: string; alt: string; keterangan?: string }

type Materi = {
  slug: string
  judul: string
  kategori: 'TWK' | 'TIU' | 'TKP'
  subtopik: string
  ringkasan: string
  estimasiMenit: number
  bagian: Array<{ judul: string; blok: MateriBlok[] }>
  rujukan?: string[]
}

type Tetangga = { slug: string; judul: string }

type Status = 'memuat' | 'siap' | 'terkunci' | 'masuk' | 'gagal'

export default function BacaMateriPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const [materi, setMateri] = useState<Materi | null>(null)
  const [status, setStatus] = useState<Status>('memuat')
  const [tandaAir, setTandaAir] = useState('')
  const [sebelumnya, setSebelumnya] = useState<Tetangga | null>(null)
  const [berikutnya, setBerikutnya] = useState<Tetangga | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('cpns_token') : null
      if (!token) {
        setStatus('masuk')
        return
      }

      try {
        const res = await fetch(`/api/materi/${encodeURIComponent(slug)}`, {
          headers: sessionHeaders(),
        })
        if (cancelled) return
        if (res.status === 401) {
          setStatus('masuk')
          return
        }
        if (res.status === 403) {
          setStatus('terkunci')
          return
        }
        if (!res.ok) {
          setStatus('gagal')
          return
        }
        const data = await res.json()
        setMateri(data.materi ?? null)
        setSebelumnya(data.sebelumnya ?? null)
        setBerikutnya(data.berikutnya ?? null)
        setTandaAir(data.pembaca?.email || 'Peserta berbayar')
        setStatus('siap')
      } catch {
        if (!cancelled) setStatus('gagal')
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [slug])

  // Proteksi unduh di sisi klien: menu klik kanan, seret gambar, dan pintasan
  // simpan/cetak diblokir. Ini lapisan tambahan; isi modul sendiri hanya keluar
  // lewat API bertoken sehingga tidak ada URL statis untuk diunduh.
  useEffect(() => {
    if (status !== 'siap') return

    const blokirMenu = (event: MouseEvent) => event.preventDefault()
    const blokirSeret = (event: DragEvent) => event.preventDefault()
    const blokirPintasan = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return
      const tombol = event.key.toLowerCase()
      if (tombol === 's' || tombol === 'p') {
        event.preventDefault()
        window.alert('Modul ini tidak dapat diunduh atau dicetak.')
      }
    }
    const blokirCetak = (event: Event) => {
      event.preventDefault()
      window.alert('Modul ini tidak dapat diunduh atau dicetak.')
    }

    document.addEventListener('contextmenu', blokirMenu)
    document.addEventListener('dragstart', blokirSeret)
    document.addEventListener('keydown', blokirPintasan)
    window.addEventListener('beforeprint', blokirCetak)

    return () => {
      document.removeEventListener('contextmenu', blokirMenu)
      document.removeEventListener('dragstart', blokirSeret)
      document.removeEventListener('keydown', blokirPintasan)
      window.removeEventListener('beforeprint', blokirCetak)
    }
  }, [status])

  if (status === 'memuat') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="glass-panel p-8 text-center text-stone-500">Memuat modul...</div>
      </div>
    )
  }

  if (status !== 'siap' || !materi) {
    const pesan =
      status === 'masuk'
        ? {
            judul: 'Masuk untuk membaca modul',
            teks: 'Modul belajar tersedia untuk peserta yang sudah masuk.',
            aksi: <Link href="/auth/login" className="btn btn-primary">Masuk</Link>,
          }
        : status === 'terkunci'
          ? {
              judul: 'Modul khusus pelanggan berbayar',
              teks: 'Aktifkan paket berbayar untuk membuka seluruh modul belajar per materi. Akses mengikuti masa berlaku paket Anda.',
              aksi: <Link href="/paket" className="btn btn-primary">Lihat paket berbayar</Link>,
            }
          : {
              judul: 'Modul tidak dapat dimuat',
              teks: 'Terjadi kesalahan saat mengambil modul. Coba muat ulang halaman.',
              aksi: <Link href="/materi" className="btn btn-outline">Kembali ke daftar modul</Link>,
            }

    return (
      <div className="min-h-screen bg-stone-50">
        <div className="mx-auto flex min-h-screen max-w-2xl items-center px-4 py-16 sm:px-6">
          <div className="glass-panel w-full p-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mb-2 text-xl font-black tracking-tight text-stone-900">{pesan.judul}</h1>
            <p className="mb-6 text-sm text-stone-500">{pesan.teks}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {pesan.aksi}
              <Link href="/materi" className="btn btn-ghost">Daftar modul</Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-stone-50">
      {/* Tanda air identitas pembaca: menahan penyebaran tangkapan layar. */}
      <div className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden" aria-hidden="true">
        <div className="grid h-full w-full grid-cols-2 gap-16 p-8 opacity-[0.06] sm:grid-cols-3">
          {Array.from({ length: 12 }).map((_, index) => (
            <span
              key={index}
              className="-rotate-[24deg] whitespace-nowrap text-xs font-bold uppercase tracking-[0.3em] text-stone-900"
            >
              {tandaAir} · modul berbayar
            </span>
          ))}
        </div>
      </div>

      {/* Pesan ini menggantikan isi modul jika halaman dicetak. */}
      <div className="materi-cetak-pesan">
        <p className="text-base font-bold">Modul ini tidak dapat dicetak atau diunduh.</p>
        <p className="mt-2 text-sm">Baca modul langsung di aplikasi CAT CPNS sesuai masa aktif paket Anda.</p>
      </div>

      <nav className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <Link
            href="/materi"
            className="inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-stone-700 hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="truncate">Modul Belajar</span>
          </Link>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Akses berbayar
          </span>
        </div>
      </nav>

      <main className="materi-proteksi relative z-10 mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <header className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700">
              {materi.kategori} · {materi.subtopik}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-stone-500">
              <Clock className="h-3 w-3" /> {materi.estimasiMenit} menit baca
            </span>
          </div>
          <h1 className="text-2xl font-black leading-tight tracking-[-0.02em] text-stone-900 sm:text-3xl">
            {materi.judul}
          </h1>
          <p className="mt-3 text-sm text-stone-600 sm:text-base">{materi.ringkasan}</p>
        </header>

        <div className="space-y-8">
          {materi.bagian.map((bagian) => (
            <section key={bagian.judul} className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-panel sm:p-7">
              <h2 className="mb-4 text-lg font-black tracking-tight text-stone-900">{bagian.judul}</h2>
              <div className="space-y-4">
                {bagian.blok.map((blok, index) => (
                  <BlokMateri key={`${bagian.judul}-${index}`} blok={blok} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {materi.rujukan && materi.rujukan.length > 0 && (
          <section className="mt-6 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">Rujukan resmi</h2>
            <ul className="mt-1.5 space-y-1 text-xs text-stone-600">
              {materi.rujukan.map((sumber) => (
                <li key={sumber} className="flex gap-1.5">
                  <span aria-hidden="true">•</span>
                  <span>{sumber}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Navigasi modul">
          {sebelumnya ? (
            <Link
              href={`/materi/${sebelumnya.slug}`}
              className="group rounded-2xl border border-stone-200 bg-white p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/40"
            >
              <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                <ArrowLeft className="h-3.5 w-3.5" /> Modul sebelumnya
              </span>
              <p className="mt-1 text-sm font-semibold text-stone-800 group-hover:text-brand-800">
                {sebelumnya.judul}
              </p>
            </Link>
          ) : (
            <span aria-hidden="true" />
          )}
          {berikutnya && (
            <Link
              href={`/materi/${berikutnya.slug}`}
              className="group rounded-2xl border border-stone-200 bg-white p-4 text-right transition-colors hover:border-brand-200 hover:bg-brand-50/40 sm:col-start-2"
            >
              <span className="flex items-center justify-end gap-1 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Modul berikutnya <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <p className="mt-1 text-sm font-semibold text-stone-800 group-hover:text-brand-800">
                {berikutnya.judul}
              </p>
            </Link>
          )}
        </nav>

        <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5" /> Hanya untuk pembaca berbayar · tidak tersedia unduhan
          </span>
          <Link href="/materi" className="font-semibold text-brand-700 hover:text-brand-900">
            Kembali ke daftar modul
          </Link>
        </footer>
      </main>
    </div>
  )
}

function BlokMateri({ blok }: { blok: MateriBlok }) {
  if (blok.tipe === 'paragraf') {
    return <p className="text-sm leading-relaxed text-stone-700 sm:text-[15px]">{blok.teks}</p>
  }

  if (blok.tipe === 'poin') {
    return (
      <ul className="space-y-2">
        {blok.butir.map((butir) => (
          <li key={butir} className="flex gap-2 text-sm leading-relaxed text-stone-700 sm:text-[15px]">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" aria-hidden="true" />
            <span>{butir}</span>
          </li>
        ))}
      </ul>
    )
  }

  if (blok.tipe === 'catatan') {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-wide text-amber-800">{blok.judul}</p>
        <p className="mt-1 text-sm leading-relaxed text-amber-900">{blok.teks}</p>
      </div>
    )
  }

  if (blok.tipe === 'tabel') {
    return (
      <div className="-mx-1 overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50">
              {blok.kepala.map((sel) => (
                <th key={sel} className="px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-stone-500">
                  {sel}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {blok.baris.map((baris, index) => (
              <tr key={index} className="border-b border-stone-100 last:border-0 align-top">
                {baris.map((sel, selIndex) => (
                  <td
                    key={selIndex}
                    className={`px-3 py-2 text-stone-700 ${selIndex === 0 ? 'font-semibold text-stone-900' : ''}`}
                  >
                    {sel}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (blok.tipe === 'contoh') {
    return (
      <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-brand-700">Contoh soal</p>
        <p className="mt-1.5 text-sm font-medium leading-relaxed text-stone-800">{blok.soal}</p>
        <p className="mt-3 text-xs font-bold uppercase tracking-wide text-emerald-700">Pembahasan</p>
        <p className="mt-1 text-sm leading-relaxed text-stone-700">{blok.pembahasan}</p>
      </div>
    )
  }

  return <MateriGambar berkas={blok.berkas} alt={blok.alt} keterangan={blok.keterangan} />
}
