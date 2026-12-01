import Link from 'next/link'
import { MessageCircle } from 'lucide-react'

/**
 * Kontak admin dan keterangan pembayaran Midtrans.
 * Nomor dan tautan mengikuti format yang dipakai Midtrans: nomor WhatsApp dalam
 * format internasional (tanpa "+" pada tautan wa.me), nama produk "Midtrans"
 * ditautkan ke situs resminya, dan data pembayaran diarahkan ke Pemberitahuan
 * Privasi Midtrans. Tidak ada logo Midtrans yang diubah atau dipasang ulang.
 */
const ADMIN_WHATSAPP = '628582358400'
const ADMIN_WHATSAPP_LABEL = '+62 858-2358-8400'

const linkClass =
  'font-medium text-accent-700 underline decoration-accent-300 underline-offset-2 hover:text-accent-900'

export function AdminContact({ className = '' }: { className?: string }) {
  return (
    <a
      href={`https://wa.me/${ADMIN_WHATSAPP}`}
      className={`inline-flex items-center gap-2 ${linkClass} ${className}`}
      rel="noopener noreferrer"
      target="_blank"
    >
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      WhatsApp admin {ADMIN_WHATSAPP_LABEL}
    </a>
  )
}

export function PaymentSupport() {
  return (
    <section
      aria-labelledby="bantuan-pembayaran"
      className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-stat"
    >
      <h2 id="bantuan-pembayaran" className="font-semibold text-stone-900">
        Bantuan &amp; ketentuan pembayaran
      </h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-600">
        <p>
          Ada kendala saat membayar atau akses belum aktif setelah pembayaran? Hubungi admin di{' '}
          <a
            href={`https://wa.me/${ADMIN_WHATSAPP}`}
            className={linkClass}
            rel="noopener noreferrer"
            target="_blank"
          >
            WhatsApp {ADMIN_WHATSAPP_LABEL}
          </a>
          . Sertakan ID pesanan agar bisa diperiksa lebih cepat.
        </p>
        <p>
          Pembayaran diproses oleh{' '}
          <a href="https://midtrans.com" className={linkClass} rel="noopener noreferrer" target="_blank">
            Midtrans
          </a>{' '}
          (PT Midtrans) melalui halaman pembayaran Snap. CAT CPNS tidak menerima maupun menyimpan data kartu, PIN,
          atau kode OTP: seluruh data pembayaran diisi di halaman Midtrans. Metode yang tersedia (misalnya QRIS,
          GoPay, dan transfer bank/Virtual Account) mengikuti pengaturan akun merchant.
        </p>
        <p>
          Dengan melanjutkan pembayaran, Anda menyetujui pemrosesan data pembayaran oleh Midtrans sesuai{' '}
          <a
            href="https://midtrans.com/id/pemberitahuan-privasi"
            className={linkClass}
            rel="noopener noreferrer"
            target="_blank"
          >
            Pemberitahuan Privasi Midtrans
          </a>
          . Bantuan langsung dari Midtrans tersedia di{' '}
          <a
            href="https://midtrans.com/id/kontak-kami"
            className={linkClass}
            rel="noopener noreferrer"
            target="_blank"
          >
            Hubungi Midtrans
          </a>
          .
        </p>
        <p>
          Akses berbayar baru aktif setelah notifikasi pembayaran dari Midtrans tervalidasi di server. Halaman status
          pembayaran hanya menampilkan status pesanan, bukan sumber aktivasi. Rincian lengkapnya ada di{' '}
          <Link href="/syarat-ketentuan" className={linkClass}>
            Syarat &amp; Ketentuan
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
