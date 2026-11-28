'use client'

import Link from 'next/link'
import { useState } from 'react'
import { deviceHeaders, storeSession } from '@/lib/auth-client'

/**
 * Login dengan pengikatan perangkat (DEV-01..DEV-06).
 * Bila akun terikat ke perangkat lain, alur berpindah ke verifikasi OTP email.
 */
export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Alur peralihan perangkat
  const [switchRequired, setSwitchRequired] = useState(false)
  const [otpStep, setOtpStep] = useState<'request' | 'confirm'>('request')
  const [otpCode, setOtpCode] = useState('')
  const [devOtp, setDevOtp] = useState('')
  const [info, setInfo] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...deviceHeaders() },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.code === 'DEVICE_SWITCH_REQUIRED') {
          setSwitchRequired(true)
          setInfo(data.error || 'Perlu verifikasi perangkat baru.')
          return
        }
        setError(data.error || 'Gagal masuk')
        return
      }
      storeSession(data.token, data.user, data.device_token)
      window.location.href = '/dashboard'
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setLoading(false)
    }
  }

  const requestSwitch = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)
    try {
      const res = await fetch('/api/device/switch/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Gagal meminta kode')
        return
      }
      setOtpStep('confirm')
      setInfo(data.message || 'Kode dikirim ke email Anda.')
      if (data.dev_otp) {
        setDevOtp(data.dev_otp)
        setOtpCode(data.dev_otp)
      }
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setLoading(false)
    }
  }

  const confirmSwitch = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/device/switch/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: otpCode }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Verifikasi perangkat gagal')
        return
      }
      storeSession(data.token, data.user, data.device_token)
      window.location.href = '/dashboard'
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <div className="max-w-md w-full">
        <Link href="/" className="mx-auto mb-6 flex w-fit items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 via-brand-500 to-sky-800 text-[9px] font-black text-white">
            CAT
          </span>
          <span className="text-base font-extrabold tracking-tight text-stone-900">CAT CPNS</span>
        </Link>
        <div className="card mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">
              {switchRequired ? 'Verifikasi perangkat baru' : 'Masuk ke akun Anda'}
            </h2>
            <p className="text-stone-500 text-sm mt-2">
              {switchRequired
                ? 'Akun ini terikat ke perangkat lain. Kode verifikasi dikirim ke email terdaftar.'
                : 'Masukkan email dan password Anda'}
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {info && (
            <div role="status" className="mb-4 rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              {info}
            </div>
          )}

          {!switchRequired && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="label">Email</label>
                <input
                  id="login-email"
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@contoh.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div>
                <label htmlFor="login-password" className="label">Password</label>
                <input
                  id="login-password"
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-full py-3" disabled={loading}>
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>
          )}

          {switchRequired && otpStep === 'request' && (
            <form onSubmit={requestSwitch} className="space-y-4">
              <p className="text-sm text-stone-600">
                Kami akan mengirim kode 6 digit ke <span className="font-medium">{email}</span>.
                Perangkat lama tetap aktif sampai kode diverifikasi.
              </p>
              <button type="submit" className="btn btn-primary w-full py-3" disabled={loading}>
                {loading ? 'Mengirim...' : 'Kirim kode verifikasi'}
              </button>
              <button
                type="button"
                className="btn btn-outline w-full py-3"
                onClick={() => {
                  setSwitchRequired(false)
                  setInfo('')
                }}
              >
                Batal
              </button>
            </form>
          )}

          {switchRequired && otpStep === 'confirm' && (
            <form onSubmit={confirmSwitch} className="space-y-4">
              {devOtp && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                  Mode pengembangan: kode verifikasi{' '}
                  <span className="font-mono font-bold text-base tracking-widest">{devOtp}</span>
                </div>
              )}
              <div>
                <label htmlFor="switch-code" className="label">Kode verifikasi</label>
                <input
                  id="switch-code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  className="input text-center font-mono text-xl tracking-[0.5em]"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary w-full py-3"
                disabled={loading || otpCode.length !== 6}
              >
                {loading ? 'Memverifikasi...' : 'Pindahkan perangkat'}
              </button>
            </form>
          )}

          <p className="text-center text-sm text-stone-500 mt-6">
            Belum punya akun?{' '}
            <Link href="/auth/register" className="text-accent-700 hover:text-accent-900 font-medium">
              Daftar gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
