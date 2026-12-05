import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tiu-perbandingan-kuantitatif',
  judul: 'Perbandingan Kuantitatif: P dan Q',
  kategori: 'TIU',
  subtopik: 'TIU-KUANTITATIF',
  ringkasan:
    'Soal dua kuantitas P dan Q, cara menyederhanakan tanpa menghitung penuh, dan pola jebakan yang membuat P terlihat lebih besar.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Bentuk soal',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Soal memberi dua kuantitas P dan Q, lalu meminta hubungannya: P > Q, P < Q, P = Q, atau tidak dapat ditentukan. Fokusnya bukan menghitung, melainkan membandingkan struktur kedua bentuk.',
        },
        {
          tipe: 'tabel',
          kepala: ['Situasi', 'Cara cepat'],
          baris: [
            ['Bentuk serupa dengan satu angka beda', 'Bandingkan angka pembeda saja'],
            ['Pecahan dengan pembilang sama', 'Penyebut lebih kecil = nilai lebih besar'],
            ['Pecahan berbeda semua', 'Samakan penyebut atau bandingkan silang'],
            ['Bentuk aljabar', 'Sederhanakan dulu, lalu bandingkan koefisien'],
            ['Ada variabel tanpa nilai', 'Uji dua angka berbeda; jika hasil berubah, jawabannya "tidak dapat ditentukan"'],
          ],
        },
      ],
    },
    {
      judul: '2. Perbandingan pecahan dalam hitungan detik',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Perkalian silang: a/b vs c/d, bandingkan a×d dengan c×b.',
            'Bandingkan dengan 1: jika a/b < 1 dan c/d > 1, langsung ketahuan.',
            'Gunakan pembanding antara, misalnya 1/2, untuk pecahan yang berdekatan.',
            'Untuk persen, ubah ke desimal agar mudah dibandingkan.',
          ],
        },
        {
          tipe: 'contoh',
          soal: 'P = 7/9 dan Q = 11/14. Hubungan yang benar?',
          pembahasan:
            'Perkalian silang: 7 × 14 = 98 dan 11 × 9 = 99, jadi P < Q. Selisihnya tipis, sehingga estimasi kasar tidak cukup — kerjakan silang.',
        },
        {
          tipe: 'contoh',
          soal: 'P = 15% dari 240 dan Q = 12% dari 300. Hubungan yang benar?',
          pembahasan:
            'P = 36 dan Q = 36, jadi P = Q. Soal sengaja memilih angka berbeda dengan hasil sama agar peserta terburu-buru memilih Q.',
        },
      ],
    },
    {
      judul: '3. Ketika jawabannya "tidak dapat ditentukan"',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Jika P dan Q memuat variabel dan hasil perbandingan berubah saat variabel diganti, jawaban yang benar adalah "tidak dapat ditentukan". Uji dengan angka kecil, nol, dan negatif bila diperbolehkan.',
        },
        {
          tipe: 'contoh',
          soal: 'P = x² dan Q = x, untuk x bilangan bulat. Hubungan yang benar?',
          pembahasan:
            'Untuk x = 2, P = 4 > Q = 2. Untuk x = 1, P = Q = 1. Untuk x = 0, P = Q = 0. Untuk x = −2, P = 4 > Q = −2. Hasilnya tidak konsisten, jadi hubungan tidak dapat ditentukan.',
        },
        {
          tipe: 'catatan',
          judul: 'Hati-hati tanda',
          teks:
            'Mengalikan atau membagi pertidaksamaan dengan bilangan negatif membalik arah tanda. Kesalahan ini sering dipakai sebagai jebakan pada soal aljabar.',
        },
      ],
    },
  ],
}

export default materi
