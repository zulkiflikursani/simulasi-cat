import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'twk-bahasa-negara',
  judul: 'Bahasa Indonesia: Ejaan, Kalimat Efektif, dan Kata Baku',
  kategori: 'TWK',
  subtopik: 'TWK-BAHASA-INDONESIA',
  ringkasan:
    'Kedudukan bahasa Indonesia, kaidah EYD edisi V yang sering diujikan, ciri kalimat efektif, dan daftar kata baku yang sering keliru.',
  estimasiMenit: 11,
  bagian: [
    {
      judul: '1. Kedudukan dan fungsi',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Pasal 36 UUD 1945 menyebut bahasa negara ialah Bahasa Indonesia. UU 24/2009 mengatur kedudukannya sebagai bahasa nasional dan bahasa negara, dengan fungsi sebagai lambang kebanggaan, identitas, alat pemersatu, dan alat komunikasi resmi.',
        },
        {
          tipe: 'poin',
          butir: [
            'Kedudukan: bahasa nasional dan bahasa negara.',
            'Fungsi: lambang kebanggaan nasional, identitas nasional, alat pemersatu, dan alat komunikasi antar daerah.',
            'Bahasa daerah tetap dilindungi dan dipelihara sebagai kekayaan budaya.',
            'Pedoman ejaan yang berlaku: Ejaan Bahasa Indonesia yang Disempurnakan (EYD) edisi V, ditetapkan Badan Bahasa pada 16 Agustus 2022.',
          ],
        },
      ],
    },
    {
      judul: '2. Ejaan yang sering diujikan',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Aturan', 'Benar', 'Salah'],
          baris: [
            ['Huruf kapital untuk nama orang', 'Soekarno, Moh. Yamin', 'soekarno, moh. yamin'],
            ['Kata depan "di" dipisah untuk tempat', 'di kantor, di Jakarta', 'dikantor, diJakarta'],
            ['Awalan "di-" disambung untuk kata kerja', 'dibaca, ditulis', 'di baca, di tulis'],
            ['Rupiah ditulis tanpa titik dan spasi setelah Rp', 'Rp10.000,00', 'Rp. 10.000,00'],
            ['Persen ditulis tanpa spasi', '10%', '10 %'],
            ['Tanda hubung untuk pengulangan', 'anak-anak, sayur-mayur', 'anak anak, sayur mayur'],
            ['Imbuhan asing', 'analisis, objek, aktivitas', 'analisa, obyek, aktifitas'],
          ],
        },
      ],
    },
    {
      judul: '3. Kalimat efektif',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Ada subjek dan predikat yang jelas.',
            'Tidak ada kata mubazir, misalnya "para siswa-siswa" atau "sangat sekali".',
            'Tidak memakai "di mana" sebagai penghubung tempat.',
            'Kesejajaran bentuk: "membaca, menulis, dan mendengarkan", bukan "membaca, menulis, dan didengar".',
            'Hemat kata tetapi maknanya tetap utuh.',
          ],
        },
        {
          tipe: 'tabel',
          kepala: ['Kalimat tidak efektif', 'Perbaikan'],
          baris: [
            ['Para hadirin sekalian dipersilakan duduk.', 'Hadirin dipersilakan duduk.'],
            ['Ia bekerja di mana tempat itu sangat jauh.', 'Ia bekerja di tempat yang sangat jauh.'],
            ['Kami sangat berterima kasih sekali.', 'Kami berterima kasih.'],
            ['Agar supaya acara berjalan lancar, panitia berlatih.', 'Agar acara berjalan lancar, panitia berlatih.'],
          ],
        },
        {
          tipe: 'contoh',
          soal: 'Pilihlah kalimat yang paling efektif.',
          pembahasan:
            'Bandingkan pilihan yang memuat "para" bersama kata ulang, "sangat" bersama "sekali", "agar supaya", atau kata depan ganda. Pilihan dengan subjek–predikat jelas dan tanpa kata mubazir adalah jawabannya, sekalipun terdengar lebih pendek.',
        },
      ],
    },
  ],
  rujukan: [
    'UUD 1945, Pasal 36',
    'UU 24/2009 tentang Bendera, Bahasa, dan Lambang Negara, serta Lagu Kebangsaan',
    'EYD edisi V, Keputusan Kepala Badan Pengembangan dan Pembinaan Bahasa Nomor 0424/I/BS.00.01/2022',
    'KepmenPANRB 674/2026, Lampiran I huruf F (materi TWK Bahasa Indonesia)',
  ],
}

export default materi
