import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tiu-figural',
  judul: 'Figural: Serial, Analogi, dan Penalaran Matriks',
  kategori: 'TIU',
  subtopik: 'TIU-FIGURAL',
  ringkasan:
    'Tiga tipe soal gambar pada kisi-kisi 2026, aturan perubahan yang paling sering dipakai, dan urutan pemeriksaan agar tidak menghabiskan waktu.',
  estimasiMenit: 13,
  bagian: [
    {
      judul: '1. Tiga tipe soal',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Tipe', 'Bentuk soal', 'Yang dicari'],
          baris: [
            ['Serial', 'Gambar berurutan 1, 2, 3, ...', 'Gambar berikutnya'],
            ['Analogi figural', 'A : B = C : ?', 'Hubungan perubahan A→B diterapkan pada C'],
            ['Penalaran matriks', 'Matriks 2×2 atau 3×3 dengan satu sel kosong', 'Gambar yang melengkapi pola baris dan kolom'],
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Perubahan kisi-kisi 2026',
          teks:
            'Kisi-kisi SKD 2026 (KepmenPANRB 674/2026) mencantumkan serial, analogi, dan penalaran matriks pada kemampuan figural. Tipe "ketidaksamaan gambar" yang muncul pada kisi-kisi sebelumnya tidak lagi dicantumkan, meski latihannya tetap berguna untuk melatih ketelitian.',
        },
      ],
    },
    {
      judul: '2. Aturan perubahan yang sering dipakai',
      blok: [
        {
          tipe: 'gambar',
          berkas: 'pola-figural.svg',
          alt: 'Tiga kotak berisi satu, dua, dan tiga titik dengan panah ke kanan, lalu kotak kosong bertanda tanya',
          keterangan: 'Pola penambahan elemen: hitung jumlah elemen lebih dulu, lalu periksa bentuk.',
        },
        {
          tipe: 'poin',
          butir: [
            'Jumlah elemen bertambah atau berkurang secara tetap.',
            'Rotasi 45° atau 90° searah atau berlawanan jarum jam.',
            'Pencerminan terhadap sumbu vertikal atau horizontal.',
            'Penambahan atau pengurangan garis, titik, atau sisi.',
            'Pergeseran posisi elemen (atas ke kanan, dalam ke luar).',
            'Perubahan ukuran secara berurutan.',
          ],
        },
      ],
    },
    {
      judul: '3. Penalaran matriks',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Pada matriks, pola bekerja dua arah: per baris dan per kolom. Sel yang kosong harus memenuhi aturan barisnya sekaligus aturan kolomnya, sehingga jawaban yang hanya cocok pada satu arah biasanya salah.',
        },
        {
          tipe: 'poin',
          butir: [
            'Bandingkan sel pertama dan kedua pada baris yang sama: apa yang berubah?',
            'Periksa apakah perubahan yang sama terjadi pada baris lain.',
            'Ulangi pemeriksaan secara vertikal (kolom).',
            'Cari sel yang memenuhi kedua arah; jika tidak ada, periksa apakah polanya bergeser (misalnya rotasi bertambah tiap baris).',
          ],
        },
        {
          tipe: 'contoh',
          soal:
            'Matriks 2×2: sel kiri atas satu titik, kanan atas dua titik, kiri bawah dua titik, kanan bawah kosong. Gambar yang tepat adalah...',
          pembahasan:
            'Aturan baris: bertambah satu titik. Aturan kolom: bertambah satu titik. Maka sel kanan bawah berisi tiga titik. Pilihan dengan satu atau dua titik hanya memenuhi satu arah.',
        },
      ],
    },
    {
      judul: '4. Prosedur tiga langkah',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Hitung dulu: jumlah titik, garis, atau sisi pada setiap gambar. Pola angka lebih cepat terlihat.',
            'Tentukan arah: bandingkan gambar 1 ke 2, lalu 2 ke 3. Pastikan perubahan yang sama berulang.',
            'Terapkan: ubah gambar terakhir dengan aturan yang sama, lalu cocokkan dengan pilihan.',
          ],
        },
        {
          tipe: 'contoh',
          soal:
            'Gambar 1: segitiga dengan satu titik di tengah. Gambar 2: segitiga dengan dua titik. Gambar 3: segitiga dengan tiga titik. Gambar 4 yang tepat adalah...',
          pembahasan:
            'Jumlah titik bertambah satu setiap gambar, sehingga gambar 4 memiliki empat titik dengan bentuk segitiga yang sama. Pilihan dengan lima titik atau bentuk berbeda tidak mengikuti aturan.',
        },
        {
          tipe: 'catatan',
          judul: 'Jangan memilih karena mirip',
          teks:
            'Pilihan jawaban biasanya memuat gambar yang mirip tetapi arah rotasinya salah atau jumlah elemennya tidak sesuai. Periksa angka, bukan hanya bentuk.',
        },
      ],
    },
  ],
  rujukan: [
    'KepmenPANRB 674/2026, Lampiran I huruf F angka 1 huruf b (TIU: kemampuan figural)',
  ],
}

export default materi
