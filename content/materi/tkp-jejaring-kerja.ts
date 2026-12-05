import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tkp-jejaring-kerja',
  judul: 'Jejaring Kerja: Membangun dan Merawat Relasi',
  kategori: 'TKP',
  subtopik: 'TKP-JEJARING',
  ringkasan:
    'Cara membaca soal kolaborasi, membangun relasi lintas unit, menangani konflik antar rekan, dan pola jawaban berskor tinggi.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Indikator jejaring kerja',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Membangun hubungan kerja dengan pihak yang relevan sebelum dibutuhkan.',
            'Menjaga komunikasi dan kepercayaan, termasuk menepati janji kecil.',
            'Berbagi informasi dan sumber daya untuk tujuan bersama.',
            'Menyelesaikan perbedaan pendapat tanpa memutus hubungan.',
            'Melibatkan pihak lain secara proporsional, tidak mendominasi.',
          ],
        },
      ],
    },
    {
      judul: '2. Pola jawaban berskor tinggi',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Situasi', 'Skor tinggi', 'Skor rendah'],
          baris: [
            ['Butuh data dari unit lain', 'Menghubungi langsung, menjelaskan kebutuhan, menyepakati tenggat', 'Menunggu data datang sendiri'],
            ['Rekan dari unit lain lambat merespons', 'Menanyakan kendala dan menawarkan bantuan', 'Mengadukan tanpa mencari tahu sebabnya'],
            ['Beda pendapat dalam rapat', 'Mencari titik temu berdasarkan data', 'Mempertahankan pendapat agar tidak dianggap lemah'],
            ['Konflik antartim', 'Mempertemukan pihak, memisahkan masalah orang dan masalah kerja', 'Memihak salah satu tim'],
            ['Relasi baru di pelatihan', 'Menindaklanjuti dengan kontak dan kolaborasi nyata', 'Mengumpulkan kontak tanpa tindak lanjut'],
          ],
        },
      ],
    },
    {
      judul: '3. Konflik yang sering muncul di soal',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Anda membutuhkan laporan dari unit lain untuk tenggat besok, tetapi stafnya belum merespons pesan Anda. Tindakan Anda...',
          pembahasan:
            'Menghubungi lewat jalur lain (telepon atau bertemu langsung), menjelaskan dampak tenggat, dan menanyakan apa yang bisa Anda bantu. Skor rendah: meneruskan masalah ke atasan sebagai langkah pertama, atau menyerahkan pekerjaan tanpa laporan tersebut.',
        },
        {
          tipe: 'contoh',
          soal:
            'Dua rekan dari tim berbeda berselisih soal pembagian tugas dan mulai menyeret Anda. Sikap Anda...',
          pembahasan:
            'Mengajak keduanya membahas pembagian berdasarkan kewenangan dan beban kerja, lalu mencatat kesepakatannya. Menghindar sepenuhnya tidak menyelesaikan masalah, sedangkan memihak memperbesar konflik.',
        },
        {
          tipe: 'contoh',
          soal:
            'Anda diundang rapat lintas instansi yang tidak berkaitan langsung dengan tugas Anda. Tindakan Anda...',
          pembahasan:
            'Hadir bila memungkinkan dan memanfaatkannya untuk memahami kebutuhan mitra, karena relasi lintas instansi berguna bagi pekerjaan berikutnya. Menolak karena "bukan tugas saya" menutup peluang kerja sama.',
        },
      ],
    },
    {
      judul: '4. Cara memilih jawaban saat ragu',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Pilih yang membangun komunikasi dua arah, bukan sepihak.',
            'Pilih yang menyelesaikan akar masalah, bukan memindahkan beban.',
            'Pilih yang tetap dalam batas kewenangan dan aturan.',
            'Hindari pilihan yang menyalahkan, mempermalukan, atau mengadu tanpa upaya sendiri.',
          ],
        },
      ],
    },
  ],
}

export default materi
