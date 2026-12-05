import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'twk-bela-negara',
  judul: 'Bela Negara dan Ketahanan Nasional',
  kategori: 'TWK',
  subtopik: 'TWK-BELA-NEGARA',
  ringkasan:
    'Dasar hukum bela negara, lima nilai dasar, astagatra, jenis ancaman, dan contoh penerapan di lingkungan kerja.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Dasar hukum',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Dasar', 'Isi pokok'],
          baris: [
            ['Pasal 27 ayat (3) UUD 1945', 'Setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara'],
            ['Pasal 30 UUD 1945', 'Tiap-tiap warga negara berhak dan wajib ikut serta dalam usaha pertahanan dan keamanan negara'],
            ['UU 3/2002', 'Pertahanan negara adalah segala usaha untuk mempertahankan kedaulatan negara'],
            ['UU 23/2019', 'Pengelolaan sumber daya nasional untuk pertahanan negara'],
          ],
        },
        {
          tipe: 'paragraf',
          teks:
            'Bela negara tidak identik dengan angkat senjata. Pendidikan kewarganegaraan, kerja bakti, taat pajak, dan menjaga lingkungan juga termasuk upaya bela negara non-fisik.',
        },
      ],
    },
    {
      judul: '2. Lima nilai dasar bela negara',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Cinta tanah air: mengenal dan menjaga wilayah serta budaya sendiri.',
            'Kesadaran berbangsa dan bernegara: memahami hak dan kewajiban sebagai warga negara.',
            'Yakin Pancasila sebagai ideologi negara: menjadikannya pedoman bersikap.',
            'Rela berkorban untuk bangsa dan negara: mendahulukan kepentingan bersama.',
            'Memiliki kemampuan awal bela negara: fisik dan non-fisik, termasuk keterampilan dan pengetahuan.',
          ],
        },
      ],
    },
    {
      judul: '3. Astagatra dan jenis ancaman',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Trigatra (alamiah)', 'Pancagatra (sosial)'],
          baris: [
            ['Letak geografis', 'Ideologi'],
            ['Kekayaan alam', 'Politik'],
            ['Penduduk', 'Ekonomi'],
            ['—', 'Sosial budaya'],
            ['—', 'Hankam'],
          ],
        },
        {
          tipe: 'poin',
          butir: [
            'Ancaman militer: agresi, infiltrasi, spionase, sabotase, blokade.',
            'Ancaman non-militer: ideologi, politik, ekonomi, sosial budaya, teknologi informasi.',
            'Ketahanan nasional: kemampuan bangsa menghadapi tantangan, ancaman, dan gangguan untuk tetap bertahan.',
          ],
        },
      ],
    },
    {
      judul: '4. Penerapan di pekerjaan',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Kantor Anda mengadakan kerja bakti membersihkan fasilitas umum pada hari libur. Anda...',
          pembahasan:
            'Ikut serta sesuai kemampuan setelah mengatur jadwal pribadi, karena bela negara non-fisik mencakup kepedulian terhadap lingkungan bersama. Menolak karena bukan kewajiban tugas menunjukkan pemahaman yang sempit.',
        },
        {
          tipe: 'contoh',
          soal:
            'Anda menemukan unggahan berisi ajakan memboikot produk dalam negeri dengan alasan yang tidak jelas. Sikap Anda...',
          pembahasan:
            'Memeriksa kebenaran informasi dan menjelaskan dampaknya terhadap perekonomian nasional, tanpa ikut menyebarkan. Cinta tanah air diwujudkan dengan cara yang rasional, bukan dengan menyebar hoaks.',
        },
      ],
    },
  ],
  rujukan: [
    'UUD 1945, Pasal 27 ayat (3) dan Pasal 30 ayat (1)',
    'UU 3/2002 tentang Pertahanan Negara',
    'UU 23/2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara',
    'KepmenPANRB 674/2026, Lampiran I huruf F (materi TWK bela negara)',
  ],
}

export default materi
