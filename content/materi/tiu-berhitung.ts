import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tiu-berhitung',
  judul: 'Berhitung Cepat: Operasi Dasar, Pecahan, dan Persen',
  kategori: 'TIU',
  subtopik: 'TIU-BERHITUNG',
  ringkasan:
    'Aturan urutan operasi, penjumlahan pecahan, konversi desimal-persen, pangkat dan akar, serta trik estimasi agar hitungan selesai di bawah satu menit.',
  estimasiMenit: 14,
  bagian: [
    {
      judul: '1. Urutan operasi dan tanda',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Kerjakan kurung lebih dulu, lalu pangkat/akar, kemudian kali/bagi, terakhir tambah/kurang.',
            'Perkalian dan pembagian setara: kerjakan dari kiri ke kanan.',
            'Penjumlahan dan pengurangan setara: juga dari kiri ke kanan.',
            'Negatif kali negatif menjadi positif; negatif kali positif tetap negatif.',
            'Mengurangi bilangan negatif sama dengan menambah: 7 − (−3) = 10.',
          ],
        },
        {
          tipe: 'contoh',
          soal: 'Hitung 8 + 4 × 3² − (10 − 6) : 2',
          pembahasan:
            'Kurung: 10 − 6 = 4. Pangkat: 3² = 9. Maka 8 + 4 × 9 − 4 : 2 = 8 + 36 − 2 = 42.',
        },
      ],
    },
    {
      judul: '2. Pecahan dan desimal',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Operasi', 'Cara', 'Contoh'],
          baris: [
            ['Tambah/kurang', 'Samakan penyebut', '1/4 + 1/6 = 3/12 + 2/12 = 5/12'],
            ['Kali', 'Pembilang × pembilang, penyebut × penyebut', '2/3 × 3/5 = 6/15 = 2/5'],
            ['Bagi', 'Kalikan dengan kebalikannya', '2/3 : 4/5 = 2/3 × 5/4 = 10/12 = 5/6'],
            ['Pecahan campuran', 'Ubah ke pecahan biasa dulu', '2½ = 5/2'],
            ['Desimal ke pecahan', 'Tulis per 10, 100, 1.000', '0,75 = 75/100 = 3/4'],
          ],
        },
        {
          tipe: 'poin',
          butir: [
            'Pecahan senilai yang sering keluar: 1/8 = 0,125; 1/4 = 0,25; 1/3 ≈ 0,333; 1/2 = 0,5; 2/3 ≈ 0,667; 3/4 = 0,75.',
            'Membandingkan pecahan: kalikan silang, bukan mengubah semua ke desimal.',
            'Menyederhanakan: bagi pembilang dan penyebut dengan FPB.',
          ],
        },
      ],
    },
    {
      judul: '3. Persen, pangkat, dan akar',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'x% dari N = (x ÷ 100) × N.',
            'Menaikkan N sebesar x%: N × (1 + x/100). Menurunkan: N × (1 − x/100).',
            'Persen berlapis dikalikan berurutan: naik 20% lalu turun 20% = ×1,2×0,8 = 0,96.',
            'a^m × a^n = a^(m+n); a^m : a^n = a^(m−n); (a^m)^n = a^(mn).',
            'Akar: √(a×b) = √a × √b; √(a/b) = √a ÷ √b.',
            'Kuadrat yang sering muncul: 11² = 121, 12² = 144, 13² = 169, 14² = 196, 15² = 225, 16² = 256, 17² = 289, 18² = 324, 19² = 361, 20² = 400.',
          ],
        },
        {
          tipe: 'contoh',
          soal: 'Hitung 15% dari 240, lalu tambah 25% dari hasilnya.',
          pembahasan:
            '15% × 240 = 36. Tambahan 25% × 36 = 9. Hasil akhir 45. Cara lain: 36 × 1,25 = 45.',
        },
      ],
    },
    {
      judul: '4. Estimasi dan pembulatan',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Bulatkan angka ke puluhan atau ratusan terdekat saat pilihan jawaban berjauhan.',
            'Untuk perkalian besar, pecah: 48 × 25 = (50 − 2) × 25 = 1.250 − 50 = 1.200.',
            'Untuk pembagian, cari faktor yang mudah: 1.440 : 12 = 120.',
            'Periksa kewajaran hasil: persentase tidak melebihi 100% kecuali soal menyebut pertumbuhan, dan hasil pembagian oleh bilangan >1 selalu lebih kecil dari pembilangnya.',
            'Jika dua pilihan berdekatan, baru hitung tepat; jangan menghitung tepat sejak awal.',
          ],
        },
        {
          tipe: 'contoh',
          soal: 'Manakah yang paling dekat dengan 19,8% × 504?',
          pembahasan:
            'Bulatkan menjadi 20% × 500 = 100. Jawaban yang benar berada di sekitar 99,8, sehingga pilihan terdekat dapat dipilih tanpa perkalian panjang.',
        },
      ],
    },
  ],
  rujukan: [
    'KepmenPANRB 674/2026, Lampiran I huruf F angka 1 huruf b (TIU: kemampuan numerik — berhitung)',
  ],
}

export default materi
