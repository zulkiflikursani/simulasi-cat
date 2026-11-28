import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { signSessionToken } from '@/lib/session'
import { bindFirstDevice, getOrCreateDevice, issueDeviceToken } from '@/lib/device'

const MAX_ATTEMPTS = 5

/**
 * Verifikasi email dengan OTP (AUTH-02), lalu:
 * - memberi grant Free tepat satu kali (FREE-01/TIER-01),
 * - menerbitkan token sesi dan mengikat perangkat (PRD 7.1 langkah 6).
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: string
      code?: string
      device_token?: string
    }
    const email = (body.email || '').trim().toLowerCase()
    const code = body.code || ''
    const rawDevice = (body.device_token || req.headers.get('x-device-token') || '').trim()

    if (!email || !code) {
      return NextResponse.json({ error: 'Email dan kode wajib diisi' }, { status: 400 })
    }

    const otp = await prisma.otpCode.findFirst({
      where: {
        email,
        purpose: 'EMAIL_VERIFY',
        used_at: null,
        expires_at: { gt: new Date() },
      },
      orderBy: { created_at: 'desc' },
    })

    if (!otp) {
      return NextResponse.json(
        { error: 'Kode tidak ditemukan atau sudah kedaluwarsa', code: 'OTP_EXPIRED' },
        { status: 404 }
      )
    }
    if (otp.attempts >= MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: 'Batas percobaan kode terlewati. Minta kode baru.', code: 'OTP_LOCKED' },
        { status: 429 }
      )
    }

    const valid = await bcrypt.compare(String(code), otp.code_hash)
    if (!valid) {
      await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: otp.attempts + 1 } })
      return NextResponse.json(
        { error: `Kode salah. Sisa percobaan: ${MAX_ATTEMPTS - otp.attempts - 1}` },
        { status: 401 }
      )
    }

    if (!otp.user_id) {
      return NextResponse.json({ error: 'Kode tidak terkait akun' }, { status: 400 })
    }

    const user = await prisma.$transaction(async (tx) => {
      await tx.otpCode.update({ where: { id: otp.id }, data: { used_at: new Date() } })
      const updated = await tx.user.update({
        where: { id: otp.user_id as string },
        data: { email_verified_at: new Date(), status: 'ACTIVE' },
      })
      // Grant Free diberikan setelah verifikasi berhasil, bukan saat registrasi.
      const grant = await tx.userFreeGrant.findUnique({ where: { user_id: updated.id } })
      if (!grant) {
        await tx.userFreeGrant.create({
          data: { user_id: updated.id, granted_attempts: 1, consumed_attempts: 0 },
        })
      }
      return updated
    })

    const deviceToken = rawDevice || issueDeviceToken()
    const device = await getOrCreateDevice(deviceToken)
    const outcome = await bindFirstDevice(user.id, device.id)
    if (outcome.status === 'CONFLICT') {
      return NextResponse.json(
        {
          error: 'Perangkat ini terikat ke akun lain. Keluar dari akun tersebut lalu coba lagi.',
          code: 'DEVICE_BOUND_TO_OTHER_ACCOUNT',
        },
        { status: 409 }
      )
    }

    return NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, name: user.name, status: user.status },
      token: signSessionToken(user.id),
      device_token: deviceToken,
      message: 'Email terverifikasi. Anda dapat masuk.',
    })
  } catch (e) {
    console.error('Verify email error:', e)
    return NextResponse.json({ error: 'Gagal memverifikasi email' }, { status: 500 })
  }
}
