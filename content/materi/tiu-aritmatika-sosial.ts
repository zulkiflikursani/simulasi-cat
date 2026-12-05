import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tiu-aritmatika-sosial',
  judul: 'Aritmatika Sosial: Persen, Diskon, Untung-Rugi, dan Bunga',
  kategori: 'TIU',
  subtopik: 'TIU-ARITMATIKA-SOSIAL',
  ringkasan:
    'Rumus persen, diskon berlapis, untung dan rugi, bruto-netto-tara, bunga tunggal, serta cara menghindari salah basis perhitungan.',
  estimasiMenit: 14,
  bagian: [
    {
      judul: '1. Persen dan perubahannya',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Persen berarti per seratus: 25% = 25/100 = 0,25.',
            'Naik 20% lalu turun 20% bukan kembali ke harga awal: 100 → 120 → 96.',
            'Diskon 20% + 10% bukan diskon 30%; hitung berurutan: harga × 0,8 × 0,9 = 0,72 dari harga awal (diskon total 28%).',
            'Basis persen selalu nilai sebelum perubahan, kecuali soal menyebutkan lain.',
          ],
        },
      ],
    },
    {
      judul: '2. Untung, rugi, dan harga',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Istilah', 'Rumus'],
          baris: [
            ['Untung', 'Harga jual − harga beli'],
            ['Rugi', 'Harga beli − harga jual'],
            ['Persentase untung', 'Untung ÷ harga beli × 100%'],
            ['Persentase rugi', 'Rugi ÷ harga beli × 100%'],
            ['Harga jual dari untung', 'Harga beli × (1 + persen untung)'],
            ['Harga beli dari harga jual', 'Harga jual ÷ (1 + persen untung)'],
            ['Bruto', 'Netto + tara'],
            ['Harga per kg netto', 'Harga total ÷ netto'],
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Basis yang sering tertukar',
          teks:
            'Persentase untung dan rugi selalu dihitung dari harga beli, bukan harga jual. Jika soal memberi untung 25% dari harga jual, ubah dulu ke basis harga beli sebelum memakai rumus.',
        },
      ],
    },
    {
      judul: '3. Bunga dan pajak',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Bunga tunggal: bunga = modal × suku bunga per tahun × lama (dalam tahun).',
            'Jika lama dalam bulan: bagi 12; jika dalam hari: bagi 360 (konvensi umum soal).',
            'Total tabungan = modal + bunga.',
            'Harga setelah pajak: harga × (1 + persen pajak).',
            'Harga setelah pajak dan diskon: hitung diskon lebih dulu, lalu pajak dari harga setelah diskon, kecuali soal menyebut urutan lain.',
          ],
        },
        {
          tipe: 'contoh',
          soal: 'Sebuah barang dijual Rp240.000 dengan untung 20%. Berapa harga belinya?',
          pembahasan:
            'Harga jual = harga beli × 1,2. Maka harga beli = 240.000 ÷ 1,2 = Rp200.000. Kesalahan umum: menghitung 20% dari 240.000 lalu menguranginya, sehingga menghasilkan 192.000 — itu salah karena persen untung berbasis harga beli.',
        },
        {
          tipe: 'contoh',
          soal:
            'Toko memberi diskon 25%, lalu diskon tambahan 20% untuk anggota. Berapa persen total potongan dari harga awal?',
          pembahasan:
            'Harga akhir = 0,75 × 0,80 = 0,60 dari harga awal, jadi potongan total 40% — bukan 45%.',
        },
        {
          tipe: 'contoh',
          soal: 'Modal Rp5.000.000 ditabung dengan bunga tunggal 6% per tahun selama 8 bulan. Berapa total saldo?',
          pembahasan:
            'Bunga = 5.000.000 × 6% × 8/12 = 200.000. Saldo akhir Rp5.200.000.',
        },
      ],
    },
    {
      judul: '4. Strategi ujian',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Tulis besaran yang diketahui, lalu tandai mana yang menjadi basis persen.',
            'Untuk soal berlapis, kerjakan berurutan dengan faktor pengali, bukan menjumlahkan persen.',
            'Bulatkan angka saat menghitung untuk memilih jawaban, lalu periksa dengan angka pasti bila perlu.',
            'Jika pilihan jawaban berjauhan, estimasi cukup; jangan menghitung detail yang tidak diperlukan.',
          ],
        },
      ],
    },
  ],
}

export default materi
