import { NextResponse } from 'next/server'
import { requireUserId } from '@/lib/auth'
import { punyaAksesMateri } from '@/lib/materi-access'
import { daftarMateri, jumlahMateri } from '@/content/materi'

/**
 * Daftar modul belajar. Hanya metadata — isi pelajaran tidak ikut dikirim.
 * Pengguna yang belum berbayar tetap melihat judul sebagai penawaran.
 */
export async function GET(req: Request) {
  const auth = await requireUserId(req)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const akses = await punyaAksesMateri(auth.userId)
    return NextResponse.json(
      { akses_berbayar: akses, jumlah: jumlahMateri(), materi: daftarMateri() },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (error) {
    console.error('Daftar materi error:', error)
    return NextResponse.json({ error: 'Gagal memuat modul belajar' }, { status: 500 })
  }
}
