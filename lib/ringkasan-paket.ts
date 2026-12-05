/**
 * Ringkasan jumlah soal dan durasi dari paket yang benar-benar ACTIVE.
 *
 * Dipakai halaman publik agar teks "X soal" tidak pernah menjanjikan format
 * yang belum tersedia di katalog. Bila katalog berisi paket dengan jumlah soal
 * berbeda, yang ditampilkan adalah rentang (mis. "50–110"), bukan angka tetap.
 */
export type Rentang = { min: number; max: number }

export type RingkasanPaket = {
  jumlah_paket: number
  soal: Rentang | null
  menit: Rentang | null
}

const KOSONG: RingkasanPaket = { jumlah_paket: 0, soal: null, menit: null }

export function ringkasDariDaftar(
  paket: Array<{ question_count: number; duration_seconds: number }>
): RingkasanPaket {
  if (paket.length === 0) return KOSONG

  const valid = paket.filter(
    (item) => Number.isFinite(item.question_count) && item.question_count > 0
  )
  if (valid.length === 0) return { ...KOSONG, jumlah_paket: paket.length }

  const jumlahSoal = valid.map((item) => item.question_count)
  const menit = valid
    .filter((item) => Number.isFinite(item.duration_seconds) && item.duration_seconds > 0)
    .map((item) => Math.round(item.duration_seconds / 60))

  return {
    jumlah_paket: paket.length,
    soal: { min: Math.min(...jumlahSoal), max: Math.max(...jumlahSoal) },
    menit: menit.length > 0 ? { min: Math.min(...menit), max: Math.max(...menit) } : null,
  }
}

/** "110" bila seragam, "50–110" bila katalog memuat lebih dari satu format. */
export function formatRentang(rentang: Rentang | null): string | null {
  if (!rentang) return null
  return rentang.min === rentang.max ? `${rentang.min}` : `${rentang.min}–${rentang.max}`
}
