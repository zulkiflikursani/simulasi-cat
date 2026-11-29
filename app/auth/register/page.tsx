'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { storeSession } from '@/lib/auth-client'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Step 2: verifikasi kode
  const [step, setStep] = useState<1 | 2>(1)
  const [devOtp, setDevOtp] = useState('')
  const [code, setCode] = useState('')
  const [verified, setVerified] = useState(false)
  const [verifyMsg, setVerifyMsg] = useState('')
  const [resendMsg, setResendMsg] = useState('')
  const [cooldown, setCooldown] = useState(0)

  // Hitung mundur tombol "Kirim ulang kode" (server juga membatasi 60 detik).
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Gagal mendaftar')
        return
      }
      if (data.dev_otp) {
        setDevOtp(data.dev_otp)
        setCode(data.dev_otp)
      }
      setResendMsg('')
      setCooldown(60)
      setStep(2)
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setVerifyMsg('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Verifikasi gagal')
        return
      }
      // Server menerbitkan sesi dan mengikat perangkat pada verifikasi berhasil.
      if (data.token) storeSession(data.token, data.user, data.device_token)
      setVerified(true)
      setVerifyMsg(data.message || 'Email terverifikasi.')
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setResendMsg('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Gagal mengirim ulang kode')
        if (typeof data.retry_after_seconds === 'number') setCooldown(data.retry_after_seconds)
        return
      }
      if (data.dev_otp) {
        setDevOtp(data.dev_otp)
        setCode(data.dev_otp)
      }
      setResendMsg(data.message || 'Kode verifikasi baru telah dikirim.')
      setCooldown(typeof data.retry_after_seconds === 'number' ? data.retry_after_seconds : 60)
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
              {step === 1 ? 'Buat akun baru' : verified ? 'Email terverifikasi' : 'Verifikasi email'}
            </h2>
            <p className="text-stone-500 text-sm mt-2">
              {step === 1
                ? 'Daftar untuk mulai latihan ujian CPNS'
                : verified
                ? 'Akun siap digunakan. Silakan masuk.'
                : `Masukkan 6 digit kode yang dikirim ke ${email || 'email Anda'}`}
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {verified && (
            <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {verifyMsg}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="label">Nama lengkap</label>
                <input
                  type="text"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Budi Santoso"
                  required
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@contoh.com"
                  required
                />
              </div>
              <div>
                <label className="label">Password</label>
                <input
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={8}
                />
              </div>
              <button type="submit" className="btn btn-primary w-full py-3" disabled={loading}>
                {loading ? 'Memproses...' : 'Daftar'}
              </button>
            </form>
          )}

          {step === 2 && !verified && (
            <form onSubmit={handleVerify} className="space-y-4">
              {devOtp && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                  Mode pengembangan (tanpa mail server): kode verifikasi Anda{' '}
                  <span className="font-mono font-bold text-base tracking-widest">{devOtp}</span>
                </div>
              )}
              <div>
                <label className="label">Kode verifikasi</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  className="input text-center font-mono text-xl tracking-[0.5em]"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-full py-3" disabled={loading || code.length !== 6}>
                {loading ? 'Memverifikasi...' : 'Verifikasi'}
              </button>
              {resendMsg && (
                <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {resendMsg}
                </p>
              )}
              <button
                type="button"
                className="btn btn-secondary w-full py-3"
                onClick={handleResend}
                disabled={loading || cooldown > 0}
              >
                {cooldown > 0 ? `Kirim ulang kode (${cooldown}s)` : 'Kirim ulang kode'}
              </button>
              <p className="text-center text-xs text-stone-500">
                Kode berlaku 10 menit. Minta kode baru bila kode lama kedaluwarsa atau email tidak masuk.
              </p>
            </form>
          )}

          {step === 2 && verified && (
            <div className="text-center">
              <Link href="/dashboard" className="btn btn-primary w-full py-3">
                Lanjut ke Dashboard
              </Link>
            </div>
          )}

          <p className="text-center text-sm text-stone-500 mt-6">
            {verified ? (
              <>
                Kembali ke <Link href="/" className="text-accent-700 hover:text-accent-900 font-medium">Beranda</Link>
              </>
            ) : (
              <>
                Sudah punya akun?{' '}
                <Link href="/auth/login" className="text-brand-600 hover:text-brand-700 font-medium">
                  Masuk
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
