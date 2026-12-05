import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tkp-anti-radikalisme',
  judul: 'Anti-Radikalisme dan Moderasi Beragama',
  kategori: 'TKP',
  subtopik: 'TKP-RADIKALISME',
  ringkasan:
    'Ciri paham radikal, cara bersikap saat menghadapinya di lingkungan kerja, dan pola jawaban yang tetap persuasif tanpa melanggar hak orang lain.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Pengertian dan ciri',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Radikalisme adalah paham yang ingin mengubah tatanan sosial dan politik secara drastis, sering dengan cara kekerasan atau pemaksaan. Terorisme adalah tindakan kekerasan untuk menimbulkan ketakutan demi tujuan politik atau ideologi, dan diatur dalam UU 5/2018 (perubahan UU 15/2003).',
        },
        {
          tipe: 'poin',
          butir: [
            'Menolak Pancasila dan NKRI sebagai dasar bersama.',
            'Mengklaim kelompoknya paling benar dan menyalahkan pihak lain.',
            'Menganjurkan kekerasan atau permusuhan terhadap kelompok berbeda.',
            'Tertutup, mudah marah saat pandangannya dipertanyakan, dan menolak dialog.',
            'Mengajak memutus hubungan dengan keluarga atau rekan yang berbeda pandangan.',
          ],
        },
      ],
    },
    {
      judul: '2. Moderasi beragama',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Menerima keberagaman pandangan tanpa mengorbankan keyakinan sendiri.',
            'Menjaga keseimbangan antara hak dan kewajiban.',
            'Berpikir kritis dan tidak mudah percaya pada ajakan yang menuntut kebencian.',
            'Mengutamakan dialog dan musyawarah, bukan pemaksaan.',
            'Mendukung nilai kebangsaan bersama dalam keberagaman.',
          ],
        },
      ],
    },
    {
      judul: '3. Bersikap di lingkungan kerja',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Situasi', 'Respons skor tinggi', 'Respons skor rendah'],
          baris: [
            ['Rekan mengajak menolak rekan lain karena keyakinan', 'Menolak ajakan dengan sopan dan menegaskan aturan kebersamaan', 'Ikut menolak agar tidak dikucilkan'],
            ['Konten provokatif di grup kantor', 'Tidak menyebarkan, mengklarifikasi, melaporkan', 'Membalas dengan emosi'],
            ['Kuliah umum dengan narasumber eksklusif', 'Hadir bila menambah wawasan, tetap kritis terhadap klaim', 'Mengambil kesimpulan tanpa pemeriksaan'],
            ['Warga menolak kegiatan karena dihasut pihak lain', 'Mendengar kekhawatiran, melibatkan tokoh, menjelaskan tujuan kegiatan', 'Menyerahkan masalah tanpa upaya penyelesaian'],
          ],
        },
        {
          tipe: 'contoh',
          soal:
            'Rekan kerja mengajak Anda memboikot anggota tim dari latar belakang berbeda karena dianggap "tidak sejalan". Sikap Anda...',
          pembahasan:
            'Menolak ajakan dengan tegas namun sopan, mengingatkan bahwa penilaian kerja didasarkan pada kinerja dan aturan, lalu tetap bekerja bersama. Ikut memboikot melanggar nilai kebersamaan dan profesionalisme.',
        },
        {
          tipe: 'contoh',
          soal:
            'Anda melihat grup percakapan di kantor dipenuhi unggahan yang membenci kelompok tertentu. Tindakan Anda...',
          pembahasan:
            'Tidak meneruskan unggahan, mengingatkan aturan etika komunikasi, dan melaporkan kepada pihak berwenang di kantor bila berlanjut. Diam dianggap membiarkan; membalas dengan kebencian justru memperbesar konflik.',
        },
      ],
    },
    {
      judul: '4. Tip menjawab soal TKP radikalisme',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Pilih jawaban yang menolak paham kekerasan, bukan menolak orangnya.',
            'Utamakan dialog, edukasi, dan pelibatan tokoh atau pihak berwenang.',
            'Hindari pilihan yang memakai kekerasan, pengucilan, atau doxing.',
            'Jangan memilih diam atau menghindar bila masalah sudah terlihat.',
          ],
        },
      ],
    },
  ],
  rujukan: [
    'KepmenPANRB 674/2026, Lampiran I huruf F (TKP: anti radikalisme)',
    'UU 5/2018 tentang Perubahan atas UU 15/2003 tentang Pemberantasan Tindak Pidana Terorisme',
  ],
}

export default materi
