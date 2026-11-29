import crypto from 'node:crypto'
import { isMailConfigured, sendOtpEmail } from '../lib/mail.ts'

/**
 * Uji pengiriman email lewat konfigurasi SMTP di `.env`.
 *
 *   npm run mail:test                     kirim ke SMTP_USER
 *   npm run mail:test -- orang@email.com  kirim ke alamat lain
 *   npm run mail:test -- --dry-run        cek konfigurasi saja, tanpa kirim
 *
 * Skrip ini memakai fungsi pengirim yang sama dengan aplikasi, jadi hasilnya
 * mewakili pengiriman OTP sungguhan (termasuk template emailnya).
 */

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const to =
  args.find((arg) => !arg.startsWith('--')) || process.env.MAIL_TEST_TO?.trim() || process.env.SMTP_USER?.trim()

console.log('Konfigurasi SMTP yang terbaca:')
for (const name of ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'MAIL_FROM']) {
  const value = process.env[name]
  console.log(' ', name.padEnd(11), value ? value : '(kosong)')
}
const pass = process.env.SMTP_PASS
console.log(' ', 'SMTP_PASS'.padEnd(11), pass ? `(terisi, ${pass.length} karakter)` : '(kosong)')

if (!isMailConfigured()) {
  console.error(
    '\nSMTP belum lengkap. Isi SMTP_HOST, SMTP_USER, dan SMTP_PASS di .env (SMTP_PORT default 587, SMTP_SECURE true untuk port 465).'
  )
  process.exit(1)
}

if (!to) {
  console.error('\nAlamat tujuan belum ada. Isi SMTP_USER, atau jalankan: npm run mail:test -- alamat@domain.com')
  process.exit(1)
}

if (dryRun) {
  console.log('\n--dry-run: konfigurasi lengkap, email tidak dikirim.')
  process.exit(0)
}

const code = crypto.randomInt(0, 1000000).toString().padStart(6, '0')
const host = process.env.SMTP_HOST
const port = process.env.SMTP_PORT || '587'
console.log(`\nMengirim email uji ke ${to} lewat ${host}:${port} ...`)

const started = Date.now()
const result = await sendOtpEmail({ to, code, minutes: 10, purpose: 'EMAIL_VERIFY' })
const seconds = ((Date.now() - started) / 1000).toFixed(1)

if (result.ok) {
  console.log(`Berhasil dikirim dalam ${seconds}s. Periksa kotak masuk dan folder Spam ${to}.`)
  process.exit(0)
}

console.error(`Gagal mengirim dalam ${seconds}s (${result.error}). Detail error SMTP ada di atas.`)
if (host?.includes('brevo')) {
  console.error(
    'Untuk Brevo: SMTP_USER adalah login SMTP dari dashboard (mis. 9xxxxx@smtp-brevo.com), SMTP_PASS adalah SMTP key, dan MAIL_FROM harus alamat pengirim yang sudah diverifikasi di menu Senders.'
  )
}
process.exit(1)
