import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tiu-penalaran-analitis',
  judul: 'Penalaran Analitis: Urutan, Jadwal, dan Syarat',
  kategori: 'TIU',
  subtopik: 'TIU-ANALITIS',
  ringkasan:
    'Teknik menyusun tabel kemungkinan untuk soal urutan, jadwal, penempatan, dan syarat bersyarat yang memakan waktu paling banyak di TIU.',
  estimasiMenit: 15,
  bagian: [
    {
      judul: '1. Jenis soal',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Jenis', 'Ciri soal', 'Alat bantu'],
          baris: [
            ['Urutan posisi', 'Lima orang duduk berurutan', 'Garis posisi 1–5'],
            ['Jadwal', 'Kegiatan pada hari atau jam tertentu', 'Tabel hari × kegiatan'],
            ['Pengelompokan', 'Membagi orang ke beberapa tim', 'Kotak kelompok'],
            ['Syarat bersyarat', 'Jika A, maka B tidak boleh bersama C', 'Daftar larangan dan keharusan'],
            ['Kesimpulan pasti', 'Pernyataan mana yang pasti benar', 'Uji tiap pilihan pada semua kemungkinan'],
          ],
        },
      ],
    },
    {
      judul: '2. Prosedur mengerjakan',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Tulis daftar objek dan jumlah slot yang tersedia.',
            'Pisahkan aturan menjadi dua jenis: "pasti" (keharusan) dan "tidak boleh" (larangan).',
            'Terapkan aturan pasti lebih dulu karena langsung mengunci posisi.',
            'Baru terapkan larangan untuk menyisihkan kemungkinan.',
            'Untuk soal "pasti benar", cari pilihan yang bertahan di semua susunan yang mungkin.',
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Kelola waktu',
          teks:
            'Satu rangkaian soal analitis biasanya terdiri dari 4–5 pertanyaan dengan bacaan sama. Baca aturan sekali, gambar tabelnya, lalu jawab seluruh rangkaian sebelum berpindah. Jangan membaca ulang dari awal untuk setiap pertanyaan.',
        },
      ],
    },
    {
      judul: '3. Contoh terarah',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Lima peserta A, B, C, D, E presentasi berurutan. B sebelum D. C tepat setelah A. E tidak pertama dan tidak terakhir. Jika A di urutan ketiga, urutan yang mungkin adalah...',
          pembahasan:
            'A di urutan 3, maka C di urutan 4. Karena B harus sebelum D dan hanya tersisa posisi 1, 2, dan 5, maka B dan D harus menempati 1 dan 2 (B lalu D), dan E di posisi 5. Namun E tidak boleh terakhir, sehingga susunan ini tidak sah — artinya A tidak mungkin di posisi 3. Soal seperti ini menguji apakah Anda memeriksa seluruh syarat, bukan hanya sebagian.',
        },
        {
          tipe: 'contoh',
          soal:
            'Empat karyawan P, Q, R, S bertugas pada Senin sampai Kamis, satu orang per hari. Q bertugas sebelum R. S tidak pada hari Senin. P bertugas hari Kamis. Siapa yang pasti bertugas hari Selasa?',
          pembahasan:
            'P di Kamis. Sisa Senin, Selasa, Rabu untuk Q, R, S. S bukan Senin dan Kamis, jadi S di Selasa atau Rabu. Jika S di Rabu, Q dan R mengisi Senin dan Selasa dengan Q sebelum R — sah. Jika S di Selasa, Q dan R mengisi Senin dan Rabu — juga sah. Jadi tidak ada yang pasti di Selasa; jawaban yang benar adalah "tidak dapat ditentukan". Pilihan yang memaksa salah satu nama adalah jebakan.',
        },
      ],
    },
    {
      judul: '4. Kesalahan yang sering terjadi',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Menganggap satu susunan yang ditemukan sebagai satu-satunya kemungkinan.',
            'Melewatkan kata "tidak", "kecuali", atau "pasti" pada pertanyaan.',
            'Menerapkan larangan sebelum keharusan sehingga tabel cepat buntu.',
            'Tidak mencatat bahwa dua orang tidak boleh bersebelahan.',
          ],
        },
      ],
    },
  ],
}

export default materi
