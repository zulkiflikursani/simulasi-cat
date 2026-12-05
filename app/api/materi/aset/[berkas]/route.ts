import { NextResponse } from 'next/server'
import { requireUserId } from '@/lib/auth'
import { punyaAksesMateri } from '@/lib/materi-access'
import { MATERI_ASET } from '@/content/materi/aset'

const HEADER_GAMBAR = {
  // `inline` mencegah browser menawarkan "Save as"; tidak ada lampiran unduhan.
  'Content-Disposition': 'inline',
  // Isi gambar tidak boleh disimpan di cache bersama atau cache disk.
  'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cross-Origin-Resource-Policy': 'same-origin',
}

/**
 * Gambar modul belajar.
 *
 * Aset disimpan di server (bukan `public/`) dan hanya dikirim sebagai `inline`
 * untuk peserta berbayar. Semua permintaan unduhan ditolak:
 * - tidak ada header `Content-Disposition: attachment` di jalur mana pun,
 * - parameter `?unduh`, `?download`, atau `?attachment` dijawab 403,
 * - berkas berakhiran `.pdf` ditolak 403 karena modul tidak menyediakan PDF.
 */
export async function GET(req: Request, { params }: { params: Promise<{ berkas: string }> }) {
  const { berkas } = await params
  const nama = decodeURIComponent(berkas)

  // Penolakan unduhan diperiksa sebelum autentikasi: permintaan unduhan tidak
  // pernah diproses, siapa pun pengirimnya.
  const url = new URL(req.url)
  const memintaUnduh =
    url.searchParams.has('unduh') ||
    url.searchParams.has('download') ||
    url.searchParams.has('attachment')

  if (memintaUnduh || /\.pdf$/i.test(nama)) {
    return NextResponse.json(
      { error: 'Unduhan tidak diizinkan. Modul hanya dapat dibaca di aplikasi.', code: 'DOWNLOAD_BLOCKED' },
      { status: 403, headers: HEADER_GAMBAR }
    )
  }

  const auth = await requireUserId(req)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status, headers: HEADER_GAMBAR })
  }

  try {
    const akses = await punyaAksesMateri(auth.userId)
    if (!akses) {
      return NextResponse.json(
        { error: 'Modul belajar hanya untuk pelanggan berbayar yang masih aktif.', code: 'MATERI_LOCKED' },
        { status: 403, headers: HEADER_GAMBAR }
      )
    }

    const aset = MATERI_ASET[nama]
    if (!aset) {
      return NextResponse.json({ error: 'Aset tidak ditemukan' }, { status: 404, headers: HEADER_GAMBAR })
    }

    return new NextResponse(aset.isi, {
      status: 200,
      headers: { ...HEADER_GAMBAR, 'Content-Type': aset.tipe },
    })
  } catch (error) {
    console.error('Aset materi error:', error)
    return NextResponse.json({ error: 'Gagal memuat aset' }, { status: 500, headers: HEADER_GAMBAR })
  }
}
