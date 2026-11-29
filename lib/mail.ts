import nodemailer from 'nodemailer'

/**
 * Pengiriman email transaksional lewat SMTP.
 *
 * Konfigurasi (set di `.env` lokal dan di panel Environment Variables hosting):
 * - SMTP_HOST   host SMTP, mis. `mail.zrapps.my.id` (cPanel) atau `smtp-relay.brevo.com`
 * - SMTP_PORT   biasanya 587 (STARTTLS) atau 465 (SSL)
 * - SMTP_SECURE `true` untuk port 465; kosong/`false` untuk 587
 * - SMTP_USER   alamat email pengirim yang dipakai untuk login SMTP
 * - SMTP_PASS   password SMTP / app password
 * - MAIL_FROM   alamat pengirim yang tampil di email (default: SMTP_USER)
 *
 * Selama kredensial belum diisi, aplikasi tetap berjalan; di mode pengembangan
 * kode OTP dikembalikan ke klien (`dev_otp`), di produksi permintaan ditolak
 * dengan pesan agar admin mengisi konfigurasi SMTP.
 */

export type MailResult =
  | { ok: true }
  | { ok: false; error: 'EMAIL_NOT_CONFIGURED' | 'EMAIL_SEND_FAILED' }

type SmtpConfig = {
  host: string
  port: number
  secure: boolean
  user: string
  pass: string
  from: string
}

function readConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST?.trim()
  const user = process.env.SMTP_USER?.trim()
  const pass = process.env.SMTP_PASS
  if (!host || !user || !pass) return null

  const port = Number(process.env.SMTP_PORT?.trim() || 587)
  if (!Number.isInteger(port) || port <= 0 || port > 65535) return null

  const secureFlag = (process.env.SMTP_SECURE?.trim() || '').toLowerCase()
  return {
    host,
    port,
    secure: secureFlag ? secureFlag === 'true' : port === 465,
    user,
    pass,
    from: process.env.MAIL_FROM?.trim() || user,
  }
}

/** true bila kredensial SMTP lengkap sehingga email benar-benar bisa dikirim. */
export function isMailConfigured(): boolean {
  return readConfig() !== null
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function sendOtpEmail(params: {
  to: string
  code: string
  minutes: number
  purpose: 'EMAIL_VERIFY' | 'DEVICE_SWITCH'
}): Promise<MailResult> {
  const config = readConfig()
  if (!config) return { ok: false, error: 'EMAIL_NOT_CONFIGURED' }

  const isVerify = params.purpose === 'EMAIL_VERIFY'
  const subject = isVerify
    ? 'Kode verifikasi akun CAT CPNS'
    : 'Kode verifikasi pindah perangkat CAT CPNS'
  const intro = isVerify
    ? 'Gunakan kode berikut untuk memverifikasi email akun CAT CPNS Anda.'
    : 'Gunakan kode berikut untuk memindahkan akun CAT CPNS Anda ke perangkat ini.'

  const text = [
    intro,
    '',
    `Kode: ${params.code}`,
    '',
    `Kode berlaku ${params.minutes} menit.`,
    'Abaikan email ini jika Anda tidak memintanya.',
  ].join('\n')

  const html = `<!doctype html>
<html lang="id">
  <body style="margin:0;padding:24px;background:#fafaf9;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1c1917;">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:28px;">
      <p style="margin:0 0 4px;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#78716c;">CAT CPNS</p>
      <h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;">${escapeHtml(subject)}</h1>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#44403c;">${escapeHtml(intro)}</p>
      <p style="margin:0 0 20px;font-size:30px;font-weight:700;letter-spacing:.4em;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#1c1917;">${escapeHtml(params.code)}</p>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#78716c;">Kode berlaku ${params.minutes} menit. Abaikan email ini jika Anda tidak memintanya.</p>
    </div>
  </body>
</html>`

  try {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    })
    await transporter.sendMail({ from: config.from, to: params.to, subject, text, html })
    return { ok: true }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    console.error('Gagal mengirim email OTP:', message)
    return { ok: false, error: 'EMAIL_SEND_FAILED' }
  }
}
