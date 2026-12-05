// Tipe konten modul belajar. Konten disimpan di folder ini (bukan `public/`)
// dan hanya dikirim ke klien lewat API yang memeriksa sesi + entitlement berbayar.

export type MateriBlok =
  | { tipe: 'paragraf'; teks: string }
  | { tipe: 'poin'; butir: string[] }
  | { tipe: 'catatan'; judul: string; teks: string }
  | { tipe: 'tabel'; kepala: string[]; baris: string[][] }
  | { tipe: 'contoh'; soal: string; pembahasan: string }
  /** `berkas` merujuk kunci di `content/materi/aset.ts`, bukan URL publik. */
  | { tipe: 'gambar'; berkas: string; alt: string; keterangan?: string }

export type MateriBagian = {
  judul: string
  blok: MateriBlok[]
}

export type MateriKategori = 'TWK' | 'TIU' | 'TKP'

export type Materi = {
  slug: string
  judul: string
  kategori: MateriKategori
  subtopik: string
  ringkasan: string
  estimasiMenit: number
  bagian: MateriBagian[]
  /** Dasar hukum/sumber resmi yang dipakai modul ini. */
  rujukan?: string[]
}

/** Metadata untuk daftar modul; tidak memuat isi pelajaran. */
export type MateriRingkas = Pick<
  Materi,
  'slug' | 'judul' | 'kategori' | 'subtopik' | 'ringkasan' | 'estimasiMenit'
>
