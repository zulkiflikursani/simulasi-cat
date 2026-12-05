import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tkp-profesionalisme',
  judul: 'Profesionalisme, Integritas, dan Jejaring Kerja',
  kategori: 'TKP',
  subtopik: 'TKP-PROFESIONALISME',
  ringkasan:
    'Menghadapi konflik kepentingan, gratifikasi, rekan yang melanggar aturan, dan cara membangun jejaring kerja tanpa kehilangan integritas.',
  estimasiMenit: 13,
  bagian: [
    {
      judul: '1. Indikator profesionalisme',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Menuntaskan tugas sesuai standar dan tenggat, termasuk saat tidak diawasi.',
            'Memisahkan urusan pribadi dari keputusan dinas.',
            'Mengakui kekurangan dan memperbaiki, bukan menutupi kesalahan.',
            'Menjaga kerahasiaan informasi jabatan.',
            'Meningkatkan kompetensi secara berkelanjutan.',
          ],
        },
        {
          tipe: 'paragraf',
          teks:
            'Pilihan jawaban terbaik biasanya menggabungkan dua hal: menolak pelanggaran dan tetap menjaga hubungan kerja. Menolak dengan cara mempermalukan orang lain bukan jawaban skor 5.',
        },
      ],
    },
    {
      judul: '2. Integritas dalam situasi sulit',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Situasi', 'Respons skor tinggi', 'Respons skor rendah'],
          baris: [
            ['Diberi hadiah oleh pihak yang diurus', 'Menolak dengan sopan dan menjelaskan aturan gratifikasi', 'Menerima karena dianggap tanda terima kasih'],
            ['Rekan meminta tanda tangan atas pekerjaan yang tidak dilakukan', 'Menolak dan mengingatkan prosedur', 'Menandatangani agar tidak ribut'],
            ['Atasan memerintahkan hal yang melanggar aturan', 'Menjelaskan risikonya dan mengusulkan cara sah', 'Menuruti karena perintah atasan'],
            ['Menemukan kesalahan laporan sendiri', 'Melaporkan dan memperbaiki sebelum berdampak', 'Mendiamkan karena sudah diserahkan'],
          ],
        },
      ],
    },
    {
      judul: '3. Jejaring kerja',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Bangun relasi lintas unit sebelum kebutuhan mendesak muncul.',
            'Tawarkan bantuan lebih dulu; jejaring yang sehat bersifat timbal balik.',
            'Dokumentasikan kesepakatan agar kerja sama tidak bergantung pada satu orang.',
            'Sampaikan informasi dengan bahasa yang jelas dan tidak menyebar konflik.',
          ],
        },
      ],
    },
    {
      judul: '4. Contoh kasus',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Rekan satu tim sering terlambat menyerahkan bagian laporannya sehingga pekerjaan Anda tertunda. Ia sedang menghadapi masalah keluarga. Anda...',
          pembahasan:
            'Skor 5: berbicara empat mata, menanyakan kendala, menawarkan bantuan yang tidak melanggar kewenangan, dan menyepakati tenggat baru yang realistis sambil melaporkan status ke koordinator. Skor rendah: mengerjakan bagiannya diam-diam tanpa komunikasi, atau melaporkannya ke atasan tanpa mencoba menyelesaikan lebih dulu.',
        },
        {
          tipe: 'contoh',
          soal:
            'Dalam rapat, usulan Anda ditolak dan diganti usulan rekan yang menurut Anda kurang tepat. Keputusan sudah diambil. Sikap Anda...',
          pembahasan:
            'Skor 5: menerima keputusan rapat dan mendukung pelaksanaannya, sambil mencatat risiko yang Anda lihat untuk dievaluasi kemudian. Skor rendah: tetap menjalankan usulan sendiri, atau menarik diri dari pelaksanaan.',
        },
      ],
    },
  ],
  rujukan: [
    'UU 20/2023 tentang Aparatur Sipil Negara, Pasal 3 ayat (2) (nilai dasar ASN)',
    'KepmenPANRB 674/2026, Lampiran I huruf F (TKP: profesionalisme)',
  ],
}

export default materi
