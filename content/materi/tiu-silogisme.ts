import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tiu-silogisme',
  judul: 'Silogisme dan Penalaran Analitis',
  kategori: 'TIU',
  subtopik: 'TIU-LOGIKA',
  ringkasan:
    'Modus ponens, modus tollens, silogisme hipotetis, kuantor semua/sebagian, dan cara menghindari kesimpulan yang terlalu jauh.',
  estimasiMenit: 13,
  bagian: [
    {
      judul: '1. Tiga bentuk penalaran yang paling sering diuji',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Bentuk', 'Premis', 'Kesimpulan sah'],
          baris: [
            ['Modus ponens', 'Jika P maka Q. P benar.', 'Q benar'],
            ['Modus tollens', 'Jika P maka Q. Q salah.', 'P salah'],
            ['Silogisme hipotetis', 'Jika P maka Q. Jika Q maka R.', 'Jika P maka R'],
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Dua kesalahan klasik',
          teks:
            'Menyimpulkan "P benar" dari "Q benar" (mengafirmasi konsekuen) dan menyimpulkan "Q salah" dari "P salah" (menolak anteseden). Keduanya tidak sah, tetapi sering dipasang sebagai pilihan yang terdengar masuk akal.',
        },
      ],
    },
    {
      judul: '2. Kuantor: semua, sebagian, tidak ada',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Semua A adalah B + semua B adalah C → semua A adalah C (sah).',
            'Semua A adalah B + sebagian B adalah C → tidak dapat disimpulkan tentang A dan C.',
            'Sebagian A adalah B + semua B adalah C → sebagian A adalah C (sah).',
            'Tidak ada A yang B + semua C adalah A → tidak ada C yang B (sah).',
          ],
        },
        {
          tipe: 'paragraf',
          teks:
            'Aturan praktisnya: kesimpulan tidak boleh lebih kuat daripada premis. Jika premis hanya "sebagian", kesimpulan "semua" selalu salah.',
        },
      ],
    },
    {
      judul: '3. Strategi menjawab tanpa diagram',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Beri nama pendek untuk setiap kelompok, misalnya A, B, C, agar tidak tersesat dalam kalimat panjang.',
            'Tandai arah implikasi dengan panah: P → Q. Jangan pernah membalik arah panah.',
            'Untuk soal "kesimpulan yang paling tepat", buang pilihan yang menambah informasi baru.',
            'Jika dua pilihan tampak benar, pilih yang cakupannya lebih sempit dan hanya menggunakan istilah pada premis.',
          ],
        },
      ],
    },
    {
      judul: '4. Contoh soal',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Semua pegawai yang mengikuti pelatihan lulus sertifikasi. Beberapa staf administrasi mengikuti pelatihan. Kesimpulan yang tepat adalah...',
          pembahasan:
            'Staf administrasi yang mengikuti pelatihan termasuk pegawai peserta pelatihan, jadi mereka lulus sertifikasi. Karena premisnya "beberapa", kesimpulannya juga "beberapa staf administrasi lulus sertifikasi" — bukan "semua staf administrasi".',
        },
        {
          tipe: 'contoh',
          soal:
            'Jika anggaran disetujui maka kegiatan berjalan. Kegiatan tidak berjalan. Kesimpulan yang sah adalah...',
          pembahasan:
            'Modus tollens: anggaran tidak disetujui. Pilihan "anggaran disetujui tetapi kegiatan tetap tidak berjalan" bertentangan dengan premis pertama, jadi tidak mungkin benar.',
        },
        {
          tipe: 'contoh',
          soal:
            'Semua dokter di puskesmas itu mengikuti program vaksinasi. Sebagian peserta vaksinasi mengalami demam ringan. Kesimpulan yang tepat adalah...',
          pembahasan:
            'Tidak ada kesimpulan pasti tentang dokter dan demam, karena "sebagian peserta vaksinasi" belum tentu dokter. Pilihan yang menyimpulkan dokter mengalami demam adalah kesalahan kuantor.',
        },
      ],
    },
  ],
}

export default materi
