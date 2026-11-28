import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { signSessionToken } from '@/lib/session'
import {
  bindFirstDevice,
  getActiveBinding,
  getOrCreateDevice,
  issueDeviceToken,
  requiresDeviceBinding,
} from '@/lib/device'

/**
 * Login (PRD 7.2):
 * - akun harus terverifikasi dan tidak diblokir (AUTH-05),
 * - perangkat pada request dicocokkan dengan binding ACTIVE (DEV-01/DEV-02),
 * - perangkat baru tidak mencabut perangkat lama; klien diarahkan ke alur OTP (DEV-05),
 * - pembatasan perangkat hanya untuk akun trial/berbayar; ADMIN bebas berpindah perangkat.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: string
      password?: string
      device_token?: string
    }
    const email = (body.email || '').trim().toLowerCase()
    const password = body.password || ''
    const rawDevice = (body.device_token || req.headers.get('x-device-token') || '').trim()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email dan password wajib diisi' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    const valid = user ? await bcrypt.compare(password, user.password_hash) : false
    if (!user || !valid) {
      return NextResponse.json({ error: 'Email atau password salah' }, { status: 401 })
    }
    if (user.status === 'BLOCKED') {
      return NextResponse.json({ error: 'Akun diblokir. Hubungi dukungan.' }, { status: 403 })
    }
    if (!user.email_verified_at) {
      return NextResponse.json(
        { error: 'Email belum terverifikasi. Selesaikan verifikasi terlebih dahulu.', code: 'EMAIL_NOT_VERIFIED' },
        { status: 403 }
      )
    }

    const deviceToken = rawDevice || issueDeviceToken()
    const device = await getOrCreateDevice(deviceToken)
    const active = await getActiveBinding(user.id)
    const deviceEnforced = await requiresDeviceBinding(user.id)

    if (!active) {
      const outcome = await bindFirstDevice(user.id, device.id)
      if (outcome.status === 'CONFLICT' && deviceEnforced) {
        return NextResponse.json(
          { error: 'Akun terikat ke perangkat lain.', code: 'DEVICE_SWITCH_REQUIRED' },
          { status: 409 }
        )
      }
    } else if (active.device_id !== device.id && deviceEnforced) {
      return NextResponse.json(
        {
          error: 'Akun ini terikat ke perangkat lain. Verifikasi OTP untuk pindah perangkat.',
          code: 'DEVICE_SWITCH_REQUIRED',
        },
        { status: 409 }
      )
    }

    await prisma.deviceEvent.create({
      data: { user_id: user.id, device_id: device.id, event_type: 'LOGIN', metadata: {} },
    })

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        status: user.status,
        role: user.role,
        email_verified: user.email_verified_at != null,
      },
      token: signSessionToken(user.id),
      device_token: deviceToken,
    })
  } catch (e) {
    console.error('Login error:', e)
    return NextResponse.json({ error: 'Gagal login' }, { status: 500 })
  }
}
