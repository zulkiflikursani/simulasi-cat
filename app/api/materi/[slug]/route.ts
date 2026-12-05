import { NextResponse } from 'next/server'
import { requireUserId } from '@/lib/auth'
import { identitasPembaca, punyaAksesMateri } from '@/lib/materi-access'
import { cariMateri, tetanggaMateri } from '@/content/materi'

const HEADER_TERLARANG = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
}

/**
 * Isi satu modul belajar.
 * - 401 bila belum masuk.
 * - 403 MATERI_LOCKED bila tidak punya entitlement berbayar aktif.
 * - Respons tidak boleh di-cache agar isi modul tidak tersimpan di cache bersama.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requireUserId(req)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status, headers: HEADER_TERLARANG })
  }

  const { slug } = await params

  try {
    const akses = await punyaAksesMateri(auth.userId)
    if (!akses) {
      return NextResponse.json(
        {
          error: 'Modul belajar hanya untuk pelanggan berbayar yang masih aktif.',
          code: 'MATERI_LOCKED',
        },
        { status: 403, headers: HEADER_TERLARANG }
      )
    }

    const materi = cariMateri(slug)
    if (!materi) {
      return NextResponse.json({ error: 'Modul tidak ditemukan' }, { status: 404, headers: HEADER_TERLARANG })
    }

    const pembaca = await identitasPembaca(auth.userId)
    return NextResponse.json(
      {
        materi,
        // Navigasi belajar berurutan antar modul.
        ...tetanggaMateri(slug),
        // Dipakai sebagai tanda air di halaman, bukan data akun lengkap.
        pembaca: { email: pembaca?.email ?? '', nama: pembaca?.nama ?? null },
      },
      { headers: HEADER_TERLARANG }
    )
  } catch (error) {
    console.error('Detail materi error:', error)
    return NextResponse.json(
      { error: 'Gagal memuat modul' },
      { status: 500, headers: HEADER_TERLARANG }
    )
  }
}
