import Link from 'next/link'
import type { Metadata } from 'next'
import { AdminContact } from '@/components/PaymentSupport'

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan — CAT CPNS',
  description:
    'Ketentuan layanan CAT CPNS, kebijakan privasi data pembayaran, dan kontak admin.',
}

const UPDATED_AT = '1 Desember 2026'

export default function SyaratKetentuanPage() {
  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="border-b border-stone-200 bg-white/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-semibold text-stone-800 min-w-0">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 via-brand-500 to-sky-800 text-[8px] font-black text-white">
              CAT
            </span>
            <span className="truncate">Syarat &amp; Ketentuan</span>
          </Link>
          <Link href="/" className="btn btn-ghost text-sm shrink-0 whitespace-nowrap">
            ← Beranda
          </Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <header className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 mb-2">
            Syarat &amp; Ketentuan
          </h1>
          <p className="text-sm text-stone-500">Berlaku sejak {UPDATED_AT}.</p>
          <p className="text-sm text-stone-600 mt-3 max-w-2xl">
            Halaman ini menjelaskan ketentuan pemakaian layanan CAT CPNS, cara pembayaran paket berbayar
            diproses, data pembayaran yang kami simpan, serta cara menghubungi admin.
          </p>
        </header>

        <article className="space-y-6">
          <section aria-labelledby="layanan" className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-stat">
            <h2 id="layanan" className="font-semibold text-stone-900">
              1. Ketentuan layanan
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-600">
              <p>
                CAT CPNS adalah aplikasi latihan ujian CPNS berisi bank soal, simulasi dengan timer, penilaian
                otomatis, dan riwayat hasil. Layanan dipakai untuk latihan pribadi, bukan pengganti ujian resmi
                maupun jaminan kelulusan.
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  Satu akun untuk satu peserta. Akun boleh dipakai pada satu perangkat aktif; perpindahan perangkat
                  memerlukan verifikasi email.
                </li>
                <li>
                  Peserta gratis mendapat satu attempt berisi 10 soal seumur akun, dengan kunci jawaban tanpa
                  pembahasan.
                </li>
                <li>
                  Paket berbayar membuka seluruh soal paket, skor per kategori, dan pembahasan lengkap selama masa
                  berlaku paket yang dibeli. Harga dan isi paket ditampilkan di halaman{' '}
                  <Link href="/paket" className="font-medium text-accent-700 underline decoration-accent-300 underline-offset-2 hover:text-accent-900">
                    Paket Berbayar
                  </Link>
                  .
                </li>
                <li>
                  Anda bertanggung jawab menjaga kerahasiaan kata sandi dan tidak membagikan akun kepada orang lain.
                </li>
              </ul>
            </div>
          </section>

          <section aria-labelledby="pembayaran" className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-stat">
            <h2 id="pembayaran" className="font-semibold text-stone-900">
              2. Pembayaran dan aktivasi akses
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-600">
              <p>
                Pembayaran paket berbayar diproses oleh{' '}
                <a
                  href="https://midtrans.com"
                  className="font-medium text-accent-700 underline decoration-accent-300 underline-offset-2 hover:text-accent-900"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Midtrans
                </a>{' '}
                (PT Midtrans) melalui halaman pembayaran Snap. Semua nominal dalam Rupiah.
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  Pesanan dibuat dengan status menunggu pembayaran dan tautan pembayaran berlaku 24 jam. Setelah
                  kedaluwarsa, buat pesanan baru dari halaman paket.
                </li>
                <li>
                  Akses berbayar aktif otomatis hanya setelah notifikasi pembayaran dari Midtrans tervalidasi di
                  server kami. Halaman status pembayaran menampilkan status, bukan sumber aktivasi.
                </li>
                <li>
                  Bila pembayaran sudah berhasil tetapi akses belum aktif dalam beberapa menit, hubungi admin dengan
                  menyertakan ID pesanan. Admin dapat memverifikasi dan mengaktifkan akses secara manual.
                </li>
                <li>
                  Pesanan yang belum dibayar tidak memberi akses apa pun dan tidak menagih Anda.
                </li>
              </ul>
            </div>
          </section>

          <section aria-labelledby="pembatalan" className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-stat">
            <h2 id="pembatalan" className="font-semibold text-stone-900">
              3. Pembatalan dan pengembalian dana
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-600">
              <p>
                Pesanan yang belum dibayar dapat dibiarkan kedaluwarsa tanpa biaya. Pembayaran yang sudah berhasil
                dan aksesnya sudah aktif tidak dapat dibatalkan sepihak oleh pembeli.
              </p>
              <p>
                Jika akses tidak dapat dipakai karena kesalahan di sisi kami, ajukan penyelesaian melalui admin
                beserta bukti pembayaran. Pengembalian dana, bila disetujui, diproses kasus per kasus sesuai
                ketentuan penyedia pembayaran.
              </p>
            </div>
          </section>

          <section aria-labelledby="privasi" className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-stat">
            <h2 id="privasi" className="font-semibold text-stone-900">
              4. Kebijakan privasi data pembayaran
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-600">
              <p>
                Kami hanya menyimpan data yang diperlukan untuk menjalankan akun dan memverifikasi pembayaran:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>Data akun: nama, alamat email, dan kata sandi yang disimpan sebagai hash (bcrypt).</li>
                <li>
                  Data pesanan: paket, nominal, status pesanan, waktu pembuatan, serta ID transaksi dan status dari
                  Midtrans.
                </li>
                <li>
                  Data perangkat seperlunya untuk aturan satu perangkat aktif, disimpan sebagai nilai hash, bukan
                  alamat MAC mentah.
                </li>
              </ul>
              <p>
                <strong className="font-semibold text-stone-800">Kami tidak menerima maupun menyimpan data kartu,
                PIN, atau kode OTP.</strong>{' '}
                Data tersebut diisi langsung di halaman pembayaran Midtrans dan diproses oleh Midtrans sesuai{' '}
                <a
                  href="https://midtrans.com/id/pemberitahuan-privasi"
                  className="font-medium text-accent-700 underline decoration-accent-300 underline-offset-2 hover:text-accent-900"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Pemberitahuan Privasi Midtrans
                </a>
                . Data pembayaran tidak dijual atau dibagikan ke pihak lain selain penyedia pembayaran dan kewajiban
                hukum yang berlaku.
              </p>
              <p>
                Data disimpan selama akun aktif dan selama diperlukan untuk pembukuan serta penyelesaian sengketa
                pembayaran. Anda dapat meminta penghapusan akun melalui admin; data yang wajib disimpan untuk
                pembukuan tetap kami simpan sesuai ketentuan yang berlaku.
              </p>
            </div>
          </section>

          <section aria-labelledby="larangan" className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-stat">
            <h2 id="larangan" className="font-semibold text-stone-900">
              5. Penggunaan yang dilarang
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-stone-600">
              <li>Membagikan atau menjual ulang akses akun dan paket berbayar.</li>
              <li>Menyalin, menyebarluaskan, atau menjual isi bank soal dan pembahasan.</li>
              <li>Mencoba mengakses data peserta lain, mengakali kuota, atau mengganggu layanan.</li>
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Pelanggaran dapat mengakibatkan pembatasan atau penonaktifan akun tanpa pengembalian dana.
            </p>
          </section>

          <section aria-labelledby="perubahan" className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-stat">
            <h2 id="perubahan" className="font-semibold text-stone-900">
              6. Perubahan ketentuan
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Ketentuan ini dapat diperbarui sewaktu-waktu. Versi yang berlaku adalah yang tampil di halaman ini
              beserta tanggal berlakunya. Perubahan yang material akan diumumkan melalui halaman ini.
            </p>
          </section>

          <section aria-labelledby="kontak" className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-stat">
            <h2 id="kontak" className="font-semibold text-stone-900">
              7. Kontak admin
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-600">
              <p>
                Pertanyaan tentang pesanan, aktivasi akses, atau data pribadi dapat disampaikan ke admin CAT CPNS
                melalui WhatsApp:
              </p>
              <AdminContact className="text-base" />
              <p>
                Sertakan alamat email akun dan ID pesanan (tertera di halaman status pembayaran) agar pemeriksaan
                lebih cepat. Untuk kendala teknis di halaman pembayaran Midtrans, Anda juga dapat menghubungi{' '}
                <a
                  href="https://midtrans.com/id/kontak-kami"
                  className="font-medium text-accent-700 underline decoration-accent-300 underline-offset-2 hover:text-accent-900"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Midtrans
                </a>
                .
              </p>
            </div>
          </section>
        </article>
      </div>
    </div>
  )
}
