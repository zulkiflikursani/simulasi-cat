import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tkp-sosial-budaya',
  judul: 'Sosial Budaya: Adaptasi dan Kepekaan terhadap Perbedaan',
  kategori: 'TKP',
  subtopik: 'TKP-SOSIAL-BUDAYA',
  ringkasan:
    'Menghadapi perbedaan kebiasaan kerja, menjaga empati, dan menyesuaikan diri tanpa kehilangan prinsip profesional.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Yang dinilai',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Kemampuan beradaptasi dengan lingkungan dan kebiasaan baru.',
            'Kepekaan terhadap norma, adat, dan kebiasaan setempat.',
            'Empati pada kondisi sosial rekan kerja dan masyarakat.',
            'Menjaga sikap sopan tanpa mengorbankan aturan.',
            'Kesediaan belajar budaya lain, bukan menilai dengan ukuran sendiri.',
          ],
        },
      ],
    },
    {
      judul: '2. Adaptasi vs menyerah pada kebiasaan',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Adaptasi berarti menyesuaikan cara kerja dengan lingkungan baru selama tidak melanggar aturan dan nilai profesional. Soal kadang menawarkan pilihan "mengikuti semua kebiasaan setempat" — itu terlalu jauh bila kebiasaan tersebut bertentangan dengan prosedur.',
        },
        {
          tipe: 'tabel',
          kepala: ['Situasi', 'Respons skor tinggi', 'Respons skor rendah'],
          baris: [
            ['Ditempatkan di daerah dengan kebiasaan berbeda', 'Mempelajari kebiasaan setempat dan menyesuaikan cara berkomunikasi', 'Memaksakan cara kerja asal'],
            ['Warga menolak program karena adat', 'Mendengar alasan, melibatkan tokoh setempat, menyesuaikan pendekatan', 'Melanjutkan program dengan paksaan'],
            ['Rekan baru kesulitan bahasa', 'Membantu dengan bahasa sederhana dan sabar', 'Mengabaikan karena bukan tugasnya'],
            ['Kebiasaan kerja rekan berbeda', 'Menyepakati cara kerja bersama', 'Menuntut semua mengikuti cara Anda'],
          ],
        },
      ],
    },
    {
      judul: '3. Contoh kasus',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Anda ditugaskan ke kantor cabang di daerah yang jam istirahatnya berbeda dari kebiasaan Anda. Sikap Anda...',
          pembahasan:
            'Menyesuaikan jadwal kerja dengan aturan kantor setempat dan mengatur urusan pribadi di luar jam tersebut. Memaksakan jadwal lama atau sering meninggalkan kantor pada jam sibuk setempat merugikan pelayanan.',
        },
        {
          tipe: 'contoh',
          soal:
            'Sebagian warga menolak layanan karena prosesnya harus lewat aplikasi, padahal banyak yang tidak terbiasa. Tindakan Anda...',
          pembahasan:
            'Menyediakan pendampingan dan alternatif yang sah, serta menjelaskan manfaatnya dengan bahasa sederhana. Memaksa tanpa pendampingan atau menolak melayani sama-sama tidak menyelesaikan masalah.',
        },
        {
          tipe: 'contoh',
          soal:
            'Rekan kerja baru berasal dari budaya yang berbeda dan tampak canggung saat rapat. Sikap Anda...',
          pembahasan:
            'Mengajaknya berdiskusi di luar forum, memberi konteks kebiasaan kantor, dan membuka ruang agar ia berpendapat. Membiarkannya agar "belajar sendiri" bukan kolaborasi.',
        },
      ],
    },
  ],
}

export default materi
