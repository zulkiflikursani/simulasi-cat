import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import { isMailConfigured, sendOtpEmail } from '@/lib/mail'

const OTP_TTL_MINUTES = 10

function generateOtp(): string {
  return crypto.randomInt(0, 1000000).toString().padStart(6, '0')
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      name?: string
      email?: string
      password?: string
    }
    const name = body.name
    const email = (body.email || '').trim().toLowerCase()
    const password = body.password || ''

    if (!email || !password) {
      return NextResponse.json({ error: 'Email dan password wajib diisi' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password minimal 8 karakter' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 409 })
    }

    // Hash password (bcrypt, 10 rounds)
    const password_hash = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password_hash,
        status: 'PENDING_VERIFICATION',
      },
    })

    // Grant Free diberikan setelah email terverifikasi (lihat /api/auth/verify-email).

    // OTP verifikasi email: 6 digit, disimpan ter-hash, berlaku 10 menit (AUTH-02)
    const otp = generateOtp()
    const otpHash = await bcrypt.hash(otp, 10)
    await prisma.otpCode.create({
      data: {
        user_id: user.id,
        email,
        purpose: 'EMAIL_VERIFY',
        code_hash: otpHash,
        expires_at: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
      },
    })

    const mailReady = isMailConfigured()
    if (mailReady) {
      const sent = await sendOtpEmail({
        to: email,
        code: otp,
        minutes: OTP_TTL_MINUTES,
        purpose: 'EMAIL_VERIFY',
      })
      if (!sent.ok) {
        // Kode tidak sampai ke pengguna: hapus akun setengah jadi agar bisa daftar ulang.
        await prisma.user.delete({ where: { id: user.id } }).catch(() => undefined)
        return NextResponse.json(
          { error: 'Email verifikasi gagal dikirim. Coba daftar lagi beberapa saat lagi.' },
          { status: 502 }
        )
      }
    } else if (process.env.NODE_ENV === 'production') {
      await prisma.user.delete({ where: { id: user.id } }).catch(() => undefined)
      console.error('Registrasi ditolak: SMTP_HOST/SMTP_USER/SMTP_PASS belum diset di server.')
      return NextResponse.json(
        { error: 'Server belum dikonfigurasi untuk mengirim email verifikasi. Hubungi admin.' },
        { status: 503 }
      )
    }

    // DEV ONLY: tanpa mail server, kembalikan kode untuk verifikasi manual
    const devOtp = !mailReady && process.env.NODE_ENV !== 'production' ? otp : undefined

    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, status: user.status },
      message: devOtp ? 'Akun dibuat. Masukkan kode verifikasi.' : 'Akun dibuat. Cek email Anda untuk kode verifikasi.',
      ...(devOtp ? { dev_otp: devOtp } : {}),
    })
  } catch (e) {
    console.error('Register error:', e)
    return NextResponse.json({ error: 'Gagal mendaftar' }, { status: 500 })
  }
}
