import type { Materi, MateriRingkas } from './tipe'
import pancasila from './twk-pancasila'
import uud from './twk-uud-1945'
import nasionalisme from './twk-nasionalisme'
import integritas from './twk-integritas'
import belaNegara from './twk-bela-negara'
import nkri from './twk-nkri'
import bhinneka from './twk-bhinneka'
import bahasa from './twk-bahasa-negara'
import silogisme from './tiu-silogisme'
import penalaranInduktif from './tiu-penalaran-induktif'
import penalaranAnalitis from './tiu-penalaran-analitis'
import berhitung from './tiu-berhitung'
import deret from './tiu-deret-angka'
import aritmatikaSosial from './tiu-aritmatika-sosial'
import perbandinganKuantitatif from './tiu-perbandingan-kuantitatif'
import soalCerita from './tiu-soal-cerita'
import figural from './tiu-figural'
import pelayanan from './tkp-pelayanan-publik'
import profesionalisme from './tkp-profesionalisme'
import jejaringKerja from './tkp-jejaring-kerja'
import sosialBudaya from './tkp-sosial-budaya'
import tik from './tkp-teknologi-informasi'
import radikalisme from './tkp-anti-radikalisme'

/**
 * Katalog modul belajar mengikuti kisi-kisi SKD 2026
 * (KepmenPANRB 674/2026, Lampiran I huruf F):
 * 8 TWK, 9 TIU, 6 TKP.
 *
 * Urutan array adalah urutan belajar yang disarankan, dipakai juga untuk
 * navigasi "modul sebelumnya/berikutnya".
 *
 * Modul ini hanya diimpor oleh route API server. Isinya tidak pernah masuk ke
 * bundle klien, sehingga tidak ada URL statis untuk diunduh.
 */
const SEMUA_MATERI: Materi[] = [
  // TWK: nasionalisme, integritas, bela negara, empat konsensus kebangsaan, Bahasa Indonesia
  nasionalisme,
  integritas,
  belaNegara,
  pancasila,
  uud,
  nkri,
  bhinneka,
  bahasa,
  // TIU: verbal, numerik, figural
  silogisme,
  penalaranInduktif,
  penalaranAnalitis,
  berhitung,
  deret,
  aritmatikaSosial,
  perbandinganKuantitatif,
  soalCerita,
  figural,
  // TKP
  pelayanan,
  jejaringKerja,
  sosialBudaya,
  tik,
  profesionalisme,
  radikalisme,
]

export function daftarMateri(): MateriRingkas[] {
  return SEMUA_MATERI.map(({ slug, judul, kategori, subtopik, ringkasan, estimasiMenit }) => ({
    slug,
    judul,
    kategori,
    subtopik,
    ringkasan,
    estimasiMenit,
  }))
}

export function cariMateri(slug: string): Materi | null {
  return SEMUA_MATERI.find((materi) => materi.slug === slug) ?? null
}

export type MateriTetangga = { slug: string; judul: string }

/** Modul sebelum dan sesudah dalam urutan belajar. */
export function tetanggaMateri(slug: string): {
  sebelumnya: MateriTetangga | null
  berikutnya: MateriTetangga | null
} {
  const index = SEMUA_MATERI.findIndex((materi) => materi.slug === slug)
  if (index === -1) return { sebelumnya: null, berikutnya: null }

  const ke = (materi: Materi): MateriTetangga => ({ slug: materi.slug, judul: materi.judul })
  const sebelumnya = index > 0 ? ke(SEMUA_MATERI[index - 1]) : null
  const berikutnya = index < SEMUA_MATERI.length - 1 ? ke(SEMUA_MATERI[index + 1]) : null
  return { sebelumnya, berikutnya }
}

export function jumlahMateri(): { total: number; TWK: number; TIU: number; TKP: number } {
  return {
    total: SEMUA_MATERI.length,
    TWK: SEMUA_MATERI.filter((materi) => materi.kategori === 'TWK').length,
    TIU: SEMUA_MATERI.filter((materi) => materi.kategori === 'TIU').length,
    TKP: SEMUA_MATERI.filter((materi) => materi.kategori === 'TKP').length,
  }
}
