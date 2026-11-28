'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { authHeaders, clearSession } from '@/lib/auth-client'

const NAV = [
  { href: '/admin', label: 'Ringkasan' },
  { href: '/admin/soal', label: 'Kelola Soal' },
  { href: '/admin/paket', label: 'Kelola Paket' },
  { href: '/admin/pengguna', label: 'Pengguna' },
  { href: '/admin/import', label: 'Import Soal' },
  { href: '/admin/pembayaran', label: 'Pembayaran' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [state, setState] = useState<'checking' | 'allowed' | 'denied' | 'anonymous'>('checking')
  const [name, setName] = useState('')

  useEffect(() => {
    try {
      const raw = localStorage.getItem('cpns_user')
      if (raw) setName(JSON.parse(raw)?.email || '')
    } catch {
      setName('')
    }
    // Probe server: otorisasi admin ditegakkan di API, bukan hanya di UI.
    fetch('/api/admin/summary', { headers: authHeaders() })
      .then((res) => setState(res.status === 401 ? 'anonymous' : res.ok ? 'allowed' : 'denied'))
      .catch(() => setState('denied'))
  }, [])

  const logout = () => {
    clearSession()
    window.location.href = '/auth/login'
  }

  if (state === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <p className="text-sm text-stone-500">Memeriksa akses admin...</p>
      </div>
    )
  }

  if (state === 'anonymous') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
        <div className="card max-w-sm text-center">
          <h1 className="text-lg font-semibold text-stone-900">Perlu masuk</h1>
          <p className="text-sm text-stone-500 mt-2">Panel admin hanya untuk akun dengan role ADMIN.</p>
          <Link href="/auth/login" className="btn btn-primary w-full mt-6 px-4 py-2.5">
            Masuk
          </Link>
        </div>
      </div>
    )
  }

  if (state === 'denied') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
        <div className="card max-w-sm text-center">
          <h1 className="text-lg font-semibold text-stone-900">Akses ditolak</h1>
          <p className="text-sm text-stone-500 mt-2">
            Akun <span className="font-medium">{name || 'ini'}</span> tidak punya role ADMIN.
          </p>
          <div className="flex gap-3 mt-6">
            <Link href="/dashboard" className="btn btn-outline flex-1">Dashboard</Link>
            <button onClick={logout} className="btn btn-primary flex-1 px-4 py-2.5">Keluar</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 shrink-0 rounded-full bg-gradient-to-br from-brand-500 via-brand-500 to-sky-800 text-white text-[9px] font-black flex items-center justify-center">
              AD
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-stone-900 leading-tight">Admin CAT CPNS</p>
              <p className="text-xs text-stone-500 truncate">{name || 'Operator'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/dashboard" className="text-sm text-stone-500 hover:text-stone-800 hidden sm:block">
              Mode peserta
            </Link>
            <button onClick={logout} className="btn btn-outline text-sm py-2 px-3">
              Keluar
            </button>
          </div>
        </div>
        <nav className="md:hidden flex flex-wrap gap-1 px-2 pb-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-2 rounded-lg text-sm whitespace-nowrap ${
                pathname === item.href ? 'bg-brand-50 text-brand-700 font-medium' : 'text-stone-600'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="max-w-7xl mx-auto flex">
        <aside className="hidden md:block w-56 shrink-0 border-r border-stone-200 bg-white min-h-[calc(100vh-65px)]">
          <nav className="py-4 space-y-1">
            {NAV.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`block px-5 py-2.5 text-sm border-r-2 ${
                    active
                      ? 'border-brand-500 bg-brand-50 text-brand-800 font-medium'
                      : 'border-transparent text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 px-4 sm:px-6 py-8">{children}</main>
      </div>
    </div>
  )
}
