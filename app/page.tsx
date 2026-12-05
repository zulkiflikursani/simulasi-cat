import Link from 'next/link'
import Image from 'next/image'
import { AdminContact } from '@/components/PaymentSupport'
import { prisma } from '@/lib/prisma'
import { formatRentang, ringkasDariDaftar, type RingkasanPaket } from '@/lib/ringkasan-paket'
import {
  ArrowRight,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  FileText,
  Play,
  Target,
  Timer,
} from 'lucide-react'

const statsDasar = [
  {
    value: '1.000+',
    label: 'Soal Bank',
    icon: FileText,
    tile: 'bg-sky-50 text-sky-600',
  },
  {
    value: '3',
    label: 'Kategori (TWK, TIU, TKP)',
    icon: Target,
    tile: 'bg-rose-50 text-rose-500',
  },
]

// Halaman publik ini membaca katalog paket setiap permintaan agar angka soal
// selalu sama dengan yang benar-benar bisa dikerjakan peserta.
export const dynamic = 'force-dynamic'

const categories = [
  {
    name: 'TWK',
    description: 'Tes Wawasan Kebangsaan — UUD, Pemerintahan, Kebangsaan',
    icon: BookOpenCheck,
    tile: 'bg-sky-50 text-sky-600',
  },
  {
    name: 'TIU',
    description: 'Tes Intelek Umum — Aritmatika, Analogi, Bacaan',
    icon: Calculator,
    tile: 'bg-rose-50 text-rose-500',
  },
  {
    name: 'TKP',
    description: 'Tes Karakter Pribadi — Integritas, Etika, Profesionalisme',
    icon: Target,
    tile: 'bg-brand-50 text-brand-500',
  },
]

export default async function LandingPage() {
  let ringkasan: RingkasanPaket = { jumlah_paket: 0, soal: null, menit: null }
  try {
    const paket = await prisma.package.findMany({
      where: { status: 'ACTIVE' },
      select: { question_count: true, duration_seconds: true },
    })
    ringkasan = ringkasDariDaftar(paket)
  } catch (error) {
    console.error('Gagal membaca ringkasan paket:', error)
  }

  const labelSoal = formatRentang(ringkasan.soal)
  const labelMenit = formatRentang(ringkasan.menit)
  const stats = [
    ...statsDasar,
    {
      value: labelSoal ?? '—',
      label: 'Soal per Simulasi SKD',
      icon: Timer,
      tile: 'bg-brand-50 text-brand-500',
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-3 px-5">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 via-brand-500 to-sky-800 text-[9px] font-black text-white">
            CAT
          </span>
          <span className="truncate text-base font-extrabold tracking-tight sm:text-lg">CAT CPNS</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-stone-700 md:flex">
          <a href="#fitur" className="transition-colors hover:text-brand-600">
            Fitur
          </a>
          <Link href="/paket" className="transition-colors hover:text-brand-600">
            Paket Simulasi
          </Link>
          <Link href="/ujian/mulai" className="transition-colors hover:text-brand-600">
            Mulai Ujian
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link href="/auth/login" className="btn btn-ghost px-3 sm:px-4">
            Masuk
          </Link>
          <Link href="/auth/register" className="btn btn-primary px-4 sm:px-5">
            Daftar Gratis
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-80 [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_72%,transparent)]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 pb-12 pt-4 lg:grid-cols-[1.02fr_1fr] lg:gap-6 lg:pb-16">
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-600 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-accent-600" />
              Simulasi Ujian CPNS Berbasis CAT
            </span>

            <h1 className="mt-6 text-[2.1rem] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[3.35rem]">
              Latihan Ujian CPNS yang
              <br className="hidden sm:block" />{' '}
              <span className="text-accent-600">Terstruktur</span> dan{' '}
              <span className="text-brand-600">Terukur</span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-stone-600 sm:text-base">
              Bank soal 1.000+ item (TWK, TIU, TKP) dengan distribusi kognitif L2–L4 sesuai
              spesifikasi CAT-CPNS.{' '}
              {labelSoal && labelMenit
                ? `Simulasi SKD ${labelSoal} soal dalam ${labelMenit} menit, dengan pembahasan lengkap setelah selesai.`
                : 'Simulasi SKD dengan pembahasan lengkap setelah selesai.'}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/auth/register"
                className="btn btn-primary h-12 px-6 text-[15px] shadow-brand-200/80"
              >
                Mulai Gratis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/paket"
                className="btn h-12 border border-accent-300 bg-white px-6 text-[15px] font-semibold text-stone-800 hover:border-accent-600 hover:text-accent-700"
              >
                <Play className="h-4 w-4 text-accent-600" />
                Lihat Paket Simulasi
              </Link>
            </div>
          </div>

          <div className="relative">
            <Image
              src="/hero-illustration.jpg"
              alt="Ilustrasi peserta mengerjakan simulasi CAT CPNS"
              width={1184}
              height={880}
              priority
              className="mx-auto h-auto w-full max-w-[560px]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-2 max-w-6xl px-5 pb-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map(({ value, label, icon: Icon, tile }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-stat"
            >
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tile}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="text-2xl font-extrabold tracking-tight text-ink">{value}</div>
                <div className="text-xs text-stone-500">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="fitur" className="border-t border-stone-200/70 bg-stone-50/60 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Tiga kategori, satu simulasi utuh
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              Setiap paket menyusun soal TWK, TIU, dan TKP dengan proporsi resmi, lalu memberi
              pembahasan per opsi setelah ujian selesai.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {categories.map(({ name, description, icon: Icon, tile }) => (
              <div
                key={name}
                className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-stat transition-all duration-300 hover:-translate-y-1 hover:border-accent-200"
              >
                <span className={`mb-4 grid h-12 w-12 place-items-center rounded-xl ${tile}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-bold text-ink">{name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200/70 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-5 text-sm text-stone-500 sm:flex-row sm:items-center">
          <div>CAT CPNS — Simulasi Ujian CPNS</div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Bank soal tersimpan aman</span>
            <Link
              href="/syarat-ketentuan"
              className="font-medium text-accent-700 underline decoration-accent-300 underline-offset-2 hover:text-accent-900"
            >
              Syarat &amp; Ketentuan
            </Link>
            <AdminContact />
          </div>
        </div>
      </footer>
    </div>
  )
}
