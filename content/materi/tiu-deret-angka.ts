import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tiu-deret-angka',
  judul: 'Deret Angka dan Pola: Enam Tipe yang Wajib Dikenali',
  kategori: 'TIU',
  subtopik: 'TIU-DERET',
  ringkasan:
    'Pola aritmetika, geometri, bertingkat, berselang, fibonacci, dan kuadrat, plus cara memilih strategi saat deret tidak langsung terlihat.',
  estimasiMenit: 15,
  bagian: [
    {
      judul: '1. Enam tipe dasar',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Tipe', 'Ciri', 'Contoh deret', 'Langkah'],
          baris: [
            ['Aritmetika', 'Selisih tetap', '4, 9, 14, 19, ...', 'Lihat beda antar suku'],
            ['Geometri', 'Rasio tetap', '3, 6, 12, 24, ...', 'Bagi suku dengan suku sebelumnya'],
            ['Bertingkat', 'Beda berubah teratur', '2, 5, 10, 17, 26, ...', 'Hitung beda, lalu beda dari beda'],
            ['Berselang', 'Dua deret bergantian', '7, 2, 10, 4, 13, 8, ...', 'Pisahkan posisi ganjil dan genap'],
            ['Fibonacci', 'Jumlah dua suku sebelumnya', '3, 5, 8, 13, 21, ...', 'Uji penjumlahan antar suku'],
            ['Kuadrat', 'Selisih naik 2 secara teratur', '2, 6, 12, 20, 30, ...', 'Uji n(n+1) atau selisih bertingkat'],
          ],
        },
      ],
    },
    {
      judul: '2. Urutan pemeriksaan yang efisien',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Tulis selisih antar suku. Jika tetap, selesai: itu aritmetika.',
            'Jika selisih naik/turun teratur, cek selisih kedua: kemungkinan deret bertingkat atau kuadrat.',
            'Jika selisih tidak berpola, coba bagi tiap suku dengan suku sebelumnya: geometri.',
            'Jika tetap gagal, pisahkan suku ganjil dan genap, lalu periksa masing-masing.',
            'Terakhir, uji pola jumlah dua suku sebelumnya (fibonacci) atau pola pangkat.',
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Batasi waktu',
          teks:
            'Jika setelah tiga strategi deret masih buntu, lewati soal. Rata-rata satu soal TIU sebaiknya di bawah 90 detik; deret yang memakan 3 menit merugikan dua soal lain.',
        },
      ],
    },
    {
      judul: '3. Contoh pembahasan bertingkat',
      blok: [
        {
          tipe: 'contoh',
          soal: 'Tentukan suku berikutnya: 5, 8, 14, 23, 35, ...',
          pembahasan:
            'Selisih pertama: 3, 6, 9, 12. Selisihnya naik 3 secara tetap, jadi selisih berikutnya 15. Suku berikutnya 35 + 15 = 50.',
        },
        {
          tipe: 'contoh',
          soal: 'Tentukan suku berikutnya: 2, 3, 5, 4, 8, 6, 11, ...',
          pembahasan:
            'Pisahkan posisi ganjil: 2, 5, 8, 11 (naik 3) dan posisi genap: 3, 4, 6 (naik 1, lalu 2). Angka 11 adalah suku ke-7 (posisi ganjil), sehingga suku berikutnya adalah suku ke-8 di deret genap: 6 + 3 = 9. Kesalahan tersering pada deret berselang adalah melanjutkan deret ganjil padahal yang ditanya posisi genap.',
        },
        {
          tipe: 'contoh',
          soal: 'Tentukan suku berikutnya: 1, 4, 9, 16, 25, ...',
          pembahasan:
            'Deret kuadrat bilangan asli: 1², 2², 3², 4², 5². Suku berikutnya 6² = 36. Selisihnya 3, 5, 7, 9, 11 — naik 2 secara tetap, penanda kuat pola kuadrat.',
        },
      ],
    },
    {
      judul: '4. Pola figural',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Soal figural menguji perubahan yang konsisten antar gambar: jumlah sisi, rotasi, penambahan elemen, atau posisi elemen. Hitung dulu jumlah elemen tiap gambar, karena pola angka sering lebih cepat terlihat daripada pola bentuk.',
        },
        {
          tipe: 'gambar',
          berkas: 'pola-figural.svg',
          alt: 'Tiga kotak berurutan berisi satu, dua, dan tiga titik dengan panah ke kanan, lalu satu kotak kosong bertanda tanya',
          keterangan: 'Contoh pola penambahan elemen: cari aturan yang konsisten, bukan bentuk yang paling mirip.',
        },
        {
          tipe: 'poin',
          butir: [
            'Hitung jumlah elemen: jika bertambah tetap, jawabannya mengikuti jumlah itu.',
            'Periksa rotasi: putaran 45° atau 90° searah jarum jam lebih sering muncul daripada rotasi acak.',
            'Periksa pencerminan: bandingkan sisi kiri dan kanan terhadap sumbu.',
          ],
        },
      ],
    },
  ],
}

export default materi
