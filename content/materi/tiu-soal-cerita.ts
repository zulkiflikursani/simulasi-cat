import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tiu-soal-cerita',
  judul: 'Soal Cerita: Kecepatan, Kerja Bersama, dan Campuran',
  kategori: 'TIU',
  subtopik: 'TIU-SOAL-CERITA',
  ringkasan:
    'Rumus jarak-kecepatan-waktu, papasan dan susul, kerja bersama, serta campuran — lengkap dengan cara memilih variabel yang tepat.',
  estimasiMenit: 15,
  bagian: [
    {
      judul: '1. Jarak, kecepatan, waktu',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Jarak = kecepatan × waktu; kecepatan = jarak ÷ waktu; waktu = jarak ÷ kecepatan.',
            'Satuan harus konsisten: km/jam dengan jam, m/detik dengan detik.',
            'Berpapasan: waktu = jarak total ÷ (k1 + k2).',
            'Susul-menyusul: waktu = selisih jarak ÷ (k1 − k2), dengan k1 > k2.',
            'Perjalanan pulang-pergi dengan kecepatan berbeda: kecepatan rata-rata = 2·k1·k2 ÷ (k1 + k2), bukan rata-rata biasa.',
          ],
        },
        {
          tipe: 'contoh',
          soal:
            'Dua kota berjarak 180 km. Mobil A berangkat dari kota pertama dengan 60 km/jam, mobil B dari kota kedua dengan 40 km/jam pada waktu yang sama. Setelah berapa jam mereka berpapasan?',
          pembahasan:
            'Waktu = 180 ÷ (60 + 40) = 1,8 jam = 1 jam 48 menit.',
        },
        {
          tipe: 'contoh',
          soal:
            'Sebuah bus menempuh 120 km dengan 60 km/jam, lalu kembali dengan 40 km/jam. Berapa kecepatan rata-rata seluruh perjalanan?',
          pembahasan:
            'Kecepatan rata-rata = 2 × 60 × 40 ÷ (60 + 40) = 48 km/jam. Rata-rata aritmetika 50 km/jam adalah jebakan, karena waktu tempuh kedua arah berbeda.',
        },
      ],
    },
    {
      judul: '2. Kerja bersama',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Jika A menyelesaikan pekerjaan dalam a hari, kecepatannya 1/a pekerjaan per hari.',
            'A dan B bersama: 1/a + 1/b = 1/t, sehingga t = ab ÷ (a + b).',
            'Jika A dan B bersama selesai dalam t hari, dan A sendiri a hari, maka B sendiri = at ÷ (a − t).',
            'Untuk tiga pekerja, jumlahkan laju masing-masing lalu balik hasilnya.',
          ],
        },
        {
          tipe: 'contoh',
          soal: 'A dapat menyelesaikan laporan dalam 6 hari, B dalam 12 hari. Jika bekerja bersama, berapa hari?',
          pembahasan:
            't = (6 × 12) ÷ (6 + 12) = 72 ÷ 18 = 4 hari. Periksa kewajaran: hasil bersama harus lebih cepat daripada yang tercepat (6 hari), jadi 4 hari masuk akal.',
        },
      ],
    },
    {
      judul: '3. Campuran dan perbandingan',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Campuran: jumlah zat = kadar × volume.',
            'Mencampur dua larutan: total zat dibagi total volume menghasilkan kadar baru.',
            'Perbandingan senilai: jika satu naik, yang lain naik dengan rasio sama.',
            'Perbandingan berbalik nilai: jika satu naik, yang lain turun; gunakan a1 × b1 = a2 × b2.',
          ],
        },
        {
          tipe: 'contoh',
          soal:
            'Dua liter larutan 20% dicampur dengan tiga liter larutan 40%. Berapa kadar campuran?',
          pembahasan:
            'Zat = 2 × 20% + 3 × 40% = 0,4 + 1,2 = 1,6 liter dari total 5 liter, sehingga kadar 32%. Rata-rata sederhana (30%) salah karena volume berbeda.',
        },
        {
          tipe: 'contoh',
          soal: 'Sebuah pekerjaan selesai dalam 12 hari oleh 8 orang. Berapa hari jika dikerjakan 6 orang?',
          pembahasan:
            'Perbandingan berbalik nilai: 8 × 12 = 6 × x, sehingga x = 16 hari.',
        },
      ],
    },
    {
      judul: '4. Urutan mengerjakan soal cerita',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Tandai besaran yang diketahui beserta satuannya.',
            'Tentukan yang ditanya, lalu pilih rumus yang menghubungkannya.',
            'Ubah semua ke satuan yang sama sebelum menghitung.',
            'Periksa kewajaran hasil: kecepatan rata-rata tidak melebihi kecepatan tertinggi, hasil kerja bersama lebih cepat dari yang tercepat.',
            'Jika waktu tersisa sedikit, estimasi dan pilih jawaban terdekat.',
          ],
        },
      ],
    },
  ],
}

export default materi
