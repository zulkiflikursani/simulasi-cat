'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, Clock, Lock } from 'lucide-react'
import { sessionHeaders } from '@/lib/auth-client'

type MateriRingkas = {
  slug: string
  judul: string
  kategori: 'TWK' | 'TIU' | 'TKP'
  subtopik: string
  ringkasan: string
  estimasiMenit: number
}

const URUTAN_KATEGORI: Array<MateriRingkas['kategori']> = ['TWK', 'TIU', 'TKP']

const LABEL_KATEGORI: Record<MateriRingkas['kategori'], string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensia Umum',
  TKP: 'Tes Karakteristik Pribadi',
}

export default function DaftarMateriPage() {
  const [materi, setMateri] = useState<MateriRingkas[]>([])
  const [jumlah, setJumlah] = useState<{ total: number; TWK: number; TIU: number; TKP: number } | null>(null)
  const [akses, setAkses] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notAuthed, setNotAuthed] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('cpns_token') : null
      if (!token) {
        setNotAuthed(true)
        setLoading(false)
        return
      }

      try {
        const res = await fetch('/api/materi', { headers: sessionHeaders() })
        if (cancelled) return
        if (res.status === 401) {
          setNotAuthed(true)
          return
        }
        if (!res.ok) {
          setError('Gagal memuat modul belajar')
          return
        }
        const data = await res.json()
        setMateri(data.materi ?? [])
        setJumlah(data.jumlah ?? null)
        setAkses(Boolean(data.akses_berbayar))
      } catch {
        if (!cancelled) setError('Gagal terhubung ke server')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5 font-bold tracking-tight text-stone-900">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 via-brand-500 to-sky-800 text-[9px] font-black text-white">
              CAT
            </span>
            <span className="truncate text-base sm:text-lg">Modul Belajar</span>
          </Link>
          <Link href="/dashboard" className="btn btn-ghost shrink-0 whitespace-nowrap text-sm">
            ← Dashboard
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <header className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">
            <BookOpen className="h-3.5 w-3.5" /> Khusus pelanggan berbayar
          </span>
          <h1 className="mt-4 text-3xl font-black leading-tight tracking-[-0.03em] text-stone-900 sm:text-4xl">
            Modul belajar per materi
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-stone-600 sm:text-base">
            Rangkuman padat per subtopik SKD sesuai kisi-kisi resmi 2026 (KepmenPANRB 674/2026), lengkap
            dengan pola soal dan jebakan yang sering muncul. Modul dibaca di aplikasi dan tidak bisa diunduh.
          </p>
          {jumlah && (
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
              {jumlah.total} modul · {jumlah.TWK} TWK · {jumlah.TIU} TIU · {jumlah.TKP} TKP
            </p>
          )}
        </header>

        {notAuthed && (
          <div className="glass-panel p-8 text-center">
            <h2 className="mb-2 text-xl font-black tracking-tight text-stone-900">Anda belum masuk</h2>
            <p className="mb-6 text-sm text-stone-500">Masuk untuk membuka modul belajar.</p>
            <div className="flex justify-center gap-3">
              <Link href="/auth/login" className="btn btn-primary">
                Masuk
              </Link>
              <Link href="/auth/register" className="btn btn-outline">
                Daftar
              </Link>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {loading && !notAuthed && (
          <div className="glass-panel p-8 text-center text-stone-500">Memuat modul...</div>
        )}

        {!loading && !notAuthed && !akses && (
          <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-xl">
                <h2 className="flex items-center gap-2 text-base font-bold text-amber-900">
                  <Lock className="h-4 w-4" /> Modul terkunci
                </h2>
                <p className="mt-1 text-sm text-amber-800">
                  Akses modul belajar terbuka otomatis setelah pembayaran paket berbayar terverifikasi,
                  dan tetap aktif selama masa berlaku paket.
                </p>
              </div>
              <Link href="/paket" className="btn btn-primary px-5 py-2.5 text-sm">
                Buka akses
              </Link>
            </div>
          </div>
        )}

        {!loading &&
          !notAuthed &&
          URUTAN_KATEGORI.map((kategori) => {
            const daftar = materi.filter((item) => item.kategori === kategori)
            if (daftar.length === 0) return null
            return (
              <section key={kategori} className="mb-10">
                <div className="mb-4 flex items-baseline justify-between gap-3">
                  <h2 className="text-lg font-black tracking-tight text-stone-900 sm:text-xl">{kategori}</h2>
                  <p className="text-xs text-stone-500">{LABEL_KATEGORI[kategori]}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {daftar.map((item) => (
                    <article key={item.slug} className="flex flex-col rounded-2xl border border-stone-200/80 bg-white p-5 shadow-panel">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-700">
                          {item.subtopik}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-stone-400">
                          <Clock className="h-3 w-3" /> {item.estimasiMenit} menit
                        </span>
                      </div>
                      <h3 className="text-base font-bold leading-snug tracking-tight text-stone-900">
                        {item.judul}
                      </h3>
                      <p className="mt-2 flex-grow text-sm text-stone-600">{item.ringkasan}</p>
                      <Link
                        href={`/materi/${item.slug}`}
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
                      >
                        {akses ? 'Baca modul' : 'Lihat status akses'}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            )
          })}

        <p className="mt-6 rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs text-stone-500">
          Modul hanya dapat dibaca di halaman ini. Tidak tersedia versi PDF, dan gambar modul tidak dapat
          diunduh atau disimpan.
        </p>
      </main>
    </div>
  )
}
