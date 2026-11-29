import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import { isMailConfigured, sendOtpEmail } from '@/lib/mail'

const OTP_TTL_MINUTES = 10
/** Jeda minimal antar permintaan kode agar email tidak dibanjiri permintaan berulang. */
const RESEND_COOLDOWN_SECONDS = 60

function generateOtp(): string {
  return crypto.randomInt(0, 1000000).toString().padStart(6, '0')
}

/**
 * Kirim ulang kode verifikasi email (AUTH-02) untuk akun yang belum terverifikasi.
 * Kode lama yang belum terpakai dibatalkan agar hanya kode terbaru yang berlaku.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { email?: string }
    const email = (body.email || '').trim().toLowerCase()

    if (!email) {
      return NextResponse.json({ error: 'Email wajib diisi' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, status: true, email_verified_at: true },
    })
    if (!user) {
      return NextResponse.json({ error: 'Email belum terdaftar' }, { status: 404 })
    }
    if (user.status === 'BLOCKED') {
      return NextResponse.json({ error: 'Akun diblokir. Hubungi dukungan.' }, { status: 403 })
    }
    if (user.email_verified_at) {
      return NextResponse.json(
        { error: 'Email sudah terverifikasi. Silakan masuk.', code: 'ALREADY_VERIFIED' },
        { status: 409 }
      )
    }

    const last = await prisma.otpCode.findFirst({
      where: { user_id: user.id, purpose: 'EMAIL_VERIFY' },
      orderBy: { created_at: 'desc' },
      select: { created_at: true },
    })
    if (last) {
      const elapsed = (Date.now() - last.created_at.getTime()) / 1000
      if (elapsed < RESEND_COOLDOWN_SECONDS) {
        const retryAfter = Math.ceil(RESEND_COOLDOWN_SECONDS - elapsed)
        return NextResponse.json(
          {
            error: `Tunggu ${retryAfter} detik sebelum meminta kode lagi.`,
            retry_after_seconds: retryAfter,
          },
          { status: 429 }
        )
      }
    }

    const otp = generateOtp()
    const otpHash = await bcrypt.hash(otp, 10)

    await prisma.otpCode.updateMany({
      where: { user_id: user.id, purpose: 'EMAIL_VERIFY', used_at: null },
      data: { used_at: new Date() },
    })
    await prisma.otpCode.create({
      data: {
        user_id: user.id,
        email: user.email,
        purpose: 'EMAIL_VERIFY',
        code_hash: otpHash,
        expires_at: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
      },
    })

    const mailReady = isMailConfigured()
    if (mailReady) {
      const sent = await sendOtpEmail({
        to: user.email,
        code: otp,
        minutes: OTP_TTL_MINUTES,
        purpose: 'EMAIL_VERIFY',
      })
      if (!sent.ok) {
        // Batalkan kode yang tidak pernah sampai agar tidak ada kode "hantu".
        await prisma.otpCode.updateMany({
          where: { user_id: user.id, purpose: 'EMAIL_VERIFY', used_at: null },
          data: { used_at: new Date() },
        })
        return NextResponse.json(
          { error: 'Email verifikasi gagal dikirim. Coba lagi beberapa saat lagi.' },
          { status: 502 }
        )
      }
    } else if (process.env.NODE_ENV === 'production') {
      await prisma.otpCode.updateMany({
        where: { user_id: user.id, purpose: 'EMAIL_VERIFY', used_at: null },
        data: { used_at: new Date() },
      })
      console.error('Kirim ulang kode ditolak: SMTP_HOST/SMTP_USER/SMTP_PASS belum diset.')
      return NextResponse.json(
        { error: 'Server belum dikonfigurasi untuk mengirim email. Hubungi admin.' },
        { status: 503 }
      )
    }

    // Hanya tersedia di mode pengembangan (tanpa mail server).
    const devOtp = !mailReady && process.env.NODE_ENV !== 'production' ? otp : undefined

    return NextResponse.json({
      ok: true,
      message: devOtp
        ? 'Kode verifikasi baru dibuat. Masukkan kode terbaru.'
        : 'Kode verifikasi baru telah dikirim ke email Anda.',
      expires_in_minutes: OTP_TTL_MINUTES,
      retry_after_seconds: RESEND_COOLDOWN_SECONDS,
      ...(devOtp ? { dev_otp: devOtp } : {}),
    })
  } catch (e) {
    console.error('Resend OTP error:', e)
    return NextResponse.json({ error: 'Gagal mengirim ulang kode' }, { status: 500 })
  }
}
