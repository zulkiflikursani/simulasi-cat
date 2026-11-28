import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden">
      {/* Decorative gradient blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-[120px] -z-10" />
      <div className="absolute top-1/3 right-1/6 w-96 h-96 bg-emerald-200/40 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-indigo-200/40 rounded-full blur-[100px] -z-10" />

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
            <Link href="/auth/login" className="btn btn-ghost text-sm px-3 py-2 sm:px-4">
              Masuk
            </Link>
            <Link href="/auth/register" className="btn btn-primary px-4 py-2 text-sm sm:px-7 sm:py-2.5 whitespace-nowrap">
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>

      <section className="relative pt-16 sm:pt-32 pb-16 sm:pb-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12 animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/70 backdrop-blur-sm px-3 py-1 text-xs font-medium text-stone-600 mb-6 block mx-auto">
              Simulasi Ujian CPNS Berbasis CAT
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight text-stone-900 mb-6 sm:mb-8 leading-tight">
              Latihan Ujian CPNS yang <br className="hidden sm:block" />{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-indigo-600 to-emerald-600">Terstruktur dan Terukur</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-stone-600 mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed">
              Bank soal 1.000 item (TWK, TIU, TKP) dengan distribusi kognitif L2–L4 sesuai spesifikasi CAT-CPNS.
              Simulasi paket ujian 50 soal, waktu terbatas, dan pembahasan lengkap setelah selesai.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/auth/register" className="btn btn-primary px-6 sm:px-9 py-3 sm:py-3.5 text-base sm:text-lg flex items-center justify-center gap-2">
                Mulai Gratis <span className="text-amber-200">→</span>
              </Link>
              <Link href="/dashboard" className="btn btn-outline px-6 sm:px-9 py-3 sm:py-3.5 text-base sm:text-lg">
                Lihat Paket Simulasi
              </Link>
            </div>
          </div>

          {/* Stats bar - glass */}
          <div className="grid md:grid-cols-3 gap-6 mb-16 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="glass-panel p-6 text-center">
              <div className="text-3xl font-bold text-stone-800 mb-1">1.000+</div>
              <div className="text-sm text-stone-500">Soal Bank</div>
            </div>
            <div className="glass-panel p-6 text-center">
              <div className="text-3xl font-bold text-stone-800 mb-1">3</div>
              <div className="text-sm text-stone-500">Kategori (TWK, TIU, TKP)</div>
            </div>
            <div className="glass-panel p-6 text-center">
              <div className="text-3xl font-bold text-stone-800 mb-1">50</div>
              <div className="text-sm text-stone-500">Soal per Simulasi</div>
            </div>
          </div>

          {/* Category preview */}
          <div className="grid md:grid-cols-3 gap-6 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <div className="card-hover p-8 text-center hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="text-xl font-semibold text-stone-900 mb-2">TWK</h3>
              <p className="text-stone-600 text-sm">Tes Wawasan Kebangsaan — UUD, Pemerintahan, Kebangsaan</p>
            </div>
            <div className="card-hover p-8 text-center hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🧮</span>
              </div>
              <h3 className="text-xl font-semibold text-stone-900 mb-2">TIU</h3>
              <p className="text-stone-600 text-sm">Tes Intelek Umum — Aritmatika, Analogi, Bacaan</p>
            </div>
            <div className="card-hover p-8 text-center hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="text-xl font-semibold text-stone-900 mb-2">TKP</h3>
              <p className="text-stone-600 text-sm">Tes Karakter Pribadi — Integritas, Etika, Profesionalisme</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/60 bg-white/40 backdrop-blur-sm py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-sm text-stone-500">
          <div>CAT CPNS — Simulasi Ujian CPNS</div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <span>Bank soal tersimpan aman</span>
            <span>Privasi terlindungi</span>
          </div>
        </div>
      </footer>
    </div>
  )
}