import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import { isMailConfigured, sendOtpEmail } from '@/lib/mail'

const OTP_TTL_MINUTES = 10

/**
 * Langkah 1 peralihan perangkat (DEV-04): verifikasi password lalu kirim OTP
 * ke email terdaftar. Binding lama belum dicabut pada langkah ini.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { email?: string; password?: string }
    const email = (body.email || '').trim().toLowerCase()
    const password = body.password || ''

    if (!email || !password) {
      return NextResponse.json({ error: 'Email dan password wajib diisi' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    const valid = user ? await bcrypt.compare(password, user.password_hash) : false
    if (!user || !valid) {
      return NextResponse.json({ error: 'Email atau password salah' }, { status: 401 })
    }
    if (user.status === 'BLOCKED') {
      return NextResponse.json({ error: 'Akun diblokir' }, { status: 403 })
    }
    if (!user.email_verified_at) {
      return NextResponse.json({ error: 'Email belum terverifikasi' }, { status: 403 })
    }

    const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
    const codeHash = await bcrypt.hash(code, 10)

    await prisma.$transaction([
      prisma.otpCode.updateMany({
        where: { user_id: user.id, purpose: 'DEVICE_SWITCH', used_at: null },
        data: { used_at: new Date() },
      }),
      prisma.otpCode.create({
        data: {
          user_id: user.id,
          email: user.email,
          code_hash: codeHash,
          purpose: 'DEVICE_SWITCH',
          expires_at: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
        },
      }),
      prisma.deviceEvent.create({
        data: { user_id: user.id, event_type: 'SWITCH_REQUESTED', metadata: {} },
      }),
    ])

    const mailReady = isMailConfigured()
    if (mailReady) {
      const sent = await sendOtpEmail({
        to: user.email,
        code,
        minutes: OTP_TTL_MINUTES,
        purpose: 'DEVICE_SWITCH',
      })
      if (!sent.ok) {
        await prisma.otpCode.updateMany({
          where: { user_id: user.id, purpose: 'DEVICE_SWITCH', used_at: null },
          data: { used_at: new Date() },
        })
        return NextResponse.json(
          { error: 'Kode gagal dikirim ke email. Coba lagi beberapa saat lagi.' },
          { status: 502 }
        )
      }
    } else if (process.env.NODE_ENV === 'production') {
      await prisma.otpCode.updateMany({
        where: { user_id: user.id, purpose: 'DEVICE_SWITCH', used_at: null },
        data: { used_at: new Date() },
      })
      console.error('Peralihan perangkat ditolak: SMTP_HOST/SMTP_USER/SMTP_PASS belum diset.')
      return NextResponse.json(
        { error: 'Server belum dikonfigurasi untuk mengirim email. Hubungi admin.' },
        { status: 503 }
      )
    }

    return NextResponse.json({
      message: 'Kode verifikasi perangkat telah dikirim ke email terdaftar.',
      expires_in_minutes: OTP_TTL_MINUTES,
      // Hanya tersedia di mode pengembangan (tanpa mail server).
      ...(!mailReady && process.env.NODE_ENV !== 'production' ? { dev_otp: code } : {}),
    })
  } catch (e) {
    console.error('Device switch request error:', e)
    return NextResponse.json({ error: 'Gagal meminta kode peralihan perangkat' }, { status: 500 })
  }
}
