import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tiu-penalaran-induktif',
  judul: 'Penalaran Induktif: Pola Hubungan dan Generalisasi',
  kategori: 'TIU',
  subtopik: 'TIU-INDUKTIF',
  ringkasan:
    'Menemukan pola dari rangkaian informasi, menilai generalisasi yang paling berpeluang benar, dan membaca hubungan kata (analogi) sebagai salah satu bentuknya.',
  estimasiMenit: 13,
  bagian: [
    {
      judul: '1. Apa yang diukur',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Penalaran induktif bergerak dari informasi terpisah menuju pola atau simpulan umum. Berbeda dengan silogisme yang deduktif, di sini kesimpulan tidak pernah pasti 100% — yang dinilai adalah mana yang paling berpeluang benar berdasarkan data yang diberikan.',
        },
        {
          tipe: 'poin',
          butir: [
            'Mengenali pola berulang dari beberapa contoh.',
            'Memilih generalisasi yang didukung seluruh data, bukan sebagian.',
            'Menolak simpulan yang menambah informasi di luar data.',
            'Menghitung tren naik, turun, atau tetap secara konsisten.',
          ],
        },
      ],
    },
    {
      judul: '2. Hubungan kata (bentuk analogi)',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Hubungan', 'Contoh', 'Kunci'],
          baris: [
            ['Sinonim', 'pandai : cerdas', 'Makna sama'],
            ['Antonim', 'tinggi : rendah', 'Makna berlawanan'],
            ['Bagian–keseluruhan', 'roda : mobil', 'Salah satu bagian'],
            ['Alat–fungsi', 'pisau : memotong', 'Benda dan kegunaannya'],
            ['Sebab–akibat', 'hujan : banjir', 'Satu memicu yang lain'],
            ['Bahan–benda', 'kayu : meja', 'Bahan pembentuk'],
            ['Derajat', 'hangat : panas', 'Tingkat kekuatan berbeda'],
            ['Profesi–tugas', 'guru : mengajar', 'Pekerjaan dan tindakan utamanya'],
          ],
        },
        {
          tipe: 'poin',
          butir: [
            'Ucapkan hubungan dalam satu kalimat pendek: "roda adalah bagian dari mobil".',
            'Terapkan kalimat yang sama pada setiap pilihan; hanya satu yang tetap masuk akal.',
            'Perhatikan urutan: "guru : mengajar" berbeda arah dengan "mengajar : guru".',
            'Jika dua pilihan terasa benar, pilih hubungan yang paling khusus, bukan yang umum.',
          ],
        },
      ],
    },
    {
      judul: '3. Generalisasi dan tren',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Tiga kantor cabang yang menerapkan absensi digital melaporkan keterlambatan turun. Simpulan induktif yang paling tepat adalah...',
          pembahasan:
            'Yang sah: absensi digital berpeluang menurunkan keterlambatan di kantor cabang. Yang tidak sah: "semua kantor di Indonesia pasti berhasil" karena melampaui data tiga cabang, atau "absensi digital satu-satunya penyebab" karena tidak ada pembanding.',
        },
        {
          tipe: 'tabel',
          kepala: ['Data', 'Generalisasi yang didukung', 'Generalisasi yang berlebihan'],
          baris: [
            ['3 dari 5 peserta lulus', 'Sebagian peserta lulus', 'Semua peserta lulus'],
            ['Penjualan naik 3 bulan berturut-turut', 'Ada tren naik pada periode itu', 'Penjualan selalu naik'],
            ['Dua kecamatan melaporkan banjir', 'Sebagian wilayah terdampak', 'Seluruh provinsi banjir'],
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Kata penanda',
          teks:
            'Waspadai pilihan dengan "semua", "selalu", "tidak pernah", "pasti". Pada penalaran induktif, kata seperti itu biasanya berlebihan kecuali data memang mencakup seluruh populasi.',
        },
      ],
    },
    {
      judul: '4. Latihan berpola',
      blok: [
        {
          tipe: 'contoh',
          soal: 'DOKTER : RUMAH SAKIT = ... : ...',
          pembahasan:
            'Hubungannya profesi dengan tempat kerja. Pilihan yang tepat misalnya "guru : sekolah". Pilihan "pasien : dokter" salah karena arah hubungannya berbeda.',
        },
        {
          tipe: 'contoh',
          soal: 'GERAH : PANAS = ... : ...',
          pembahasan:
            'Gerah adalah akibat dari panas (sebab–akibat). Pasangan yang tepat mengikuti pola sebab–akibat, misalnya "lapar : kurang makan", bukan "dingin : hangat" yang bersifat derajat.',
        },
        {
          tipe: 'contoh',
          soal:
            'Empat dari lima desa yang mendapat pendampingan berhasil menyusun rencana pembangunan. Simpulan yang paling berpeluang benar adalah...',
          pembahasan:
            'Pendampingan berpeluang membantu desa menyusun rencana pembangunan. Pilihan "semua desa akan berhasil" terlalu kuat, dan "desa kelima gagal" tidak didukung data.',
        },
      ],
    },
  ],
  rujukan: [
    'KepmenPANRB 674/2026, Lampiran I huruf F angka 1 huruf b (TIU: silogisme, penalaran induktif, analitis)',
  ],
}

export default materi
