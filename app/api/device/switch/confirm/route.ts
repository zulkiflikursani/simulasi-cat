import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { signSessionToken } from '@/lib/session'
import { getActiveBinding, getOrCreateDevice, hashDeviceToken, issueDeviceToken, switchDevice } from '@/lib/device'

const MAX_ATTEMPTS = 5

/**
 * Langkah 2 peralihan perangkat (DEV-04..DEV-07):
 * OTP benar → perangkat lama dicabut, perangkat baru aktif, peristiwa diaudit.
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

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json({ error: 'Kode tidak valid' }, { status: 401 })
    }

    const otp = await prisma.otpCode.findFirst({
      where: {
        user_id: user.id,
        purpose: 'DEVICE_SWITCH',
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

    // Tolak perangkat yang sudah aktif untuk akun lain.
    if (rawDevice) {
      const otherBinding = await prisma.deviceBinding.findFirst({
        where: {
          device: { token_hash: hashDeviceToken(rawDevice) },
          status: 'ACTIVE',
          user_id: { not: user.id },
        },
      })
      if (otherBinding) {
        return NextResponse.json(
          { error: 'Perangkat ini terikat ke akun lain', code: 'DEVICE_BOUND_TO_OTHER_ACCOUNT' },
          { status: 409 }
        )
      }
    }

    const deviceToken = rawDevice || issueDeviceToken()
    const device = await getOrCreateDevice(deviceToken)
    const current = await getActiveBinding(user.id)

    if (current?.device_id === device.id) {
      await prisma.otpCode.update({ where: { id: otp.id }, data: { used_at: new Date() } })
      return NextResponse.json({
        ok: true,
        already_active: true,
        token: signSessionToken(user.id),
        device_token: deviceToken,
        user: { id: user.id, email: user.email, name: user.name },
      })
    }

    const outcome = await switchDevice({
      userId: user.id,
      deviceId: device.id,
      actorId: user.id,
      reason: 'DEVICE_SWITCH_OTP',
    })
    if (!outcome.ok) {
      const message =
        outcome.code === 'SWITCH_LIMIT'
          ? 'Batas peralihan perangkat (3 kali per 30 hari) telah tercapai.'
          : 'Peralihan perangkat terlalu sering. Coba lagi setelah masa jeda 24 jam.'
      return NextResponse.json({ error: message, code: outcome.code }, { status: 429 })
    }

    await prisma.otpCode.update({ where: { id: otp.id }, data: { used_at: new Date() } })

    return NextResponse.json({
      ok: true,
      token: signSessionToken(user.id),
      device_token: deviceToken,
      user: { id: user.id, email: user.email, name: user.name },
      message: 'Perangkat berhasil dipindahkan.',
    })
  } catch (e) {
    console.error('Device switch confirm error:', e)
    return NextResponse.json({ error: 'Gagal memindahkan perangkat' }, { status: 500 })
  }
}
