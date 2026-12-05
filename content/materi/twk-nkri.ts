import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'twk-nkri',
  judul: 'NKRI dan Otonomi Daerah',
  kategori: 'TWK',
  subtopik: 'TWK-NKRI',
  ringkasan:
    'Bentuk negara, pembagian urusan pusat–daerah menurut UU 23/2014, asas otonomi, dan soal hubungan pemerintah pusat dengan daerah.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Bentuk negara menurut UUD 1945',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Pasal', 'Bunyi pokok'],
          baris: [
            ['Pasal 1 ayat (1)', 'Negara Indonesia ialah negara kesatuan yang berbentuk republik'],
            ['Pasal 18 ayat (1)', 'NKRI dibagi atas daerah provinsi, dan daerah provinsi dibagi atas kabupaten/kota'],
            ['Pasal 18 ayat (2)', 'Pemerintah daerah mengurus sendiri urusan menurut asas otonomi dan tugas pembantuan'],
            ['Pasal 18A ayat (1)', 'Hubungan wewenang pusat–daerah diatur dengan undang-undang dengan memperhatikan kekhususan dan keragaman daerah'],
            ['Pasal 18B', 'Pengakuan atas satuan pemerintahan daerah yang bersifat khusus/istimewa dan kesatuan masyarakat hukum adat'],
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Negara kesatuan vs federal',
          teks:
            'Pada negara kesatuan, kedaulatan tetap di tangan pemerintah pusat dan daerah menjalankan otonomi yang diberikan. Pada negara federal, negara bagian memiliki kedaulatan sendiri. Indonesia adalah negara kesatuan dengan otonomi luas, bukan federal.',
        },
      ],
    },
    {
      judul: '2. Asas penyelenggaraan pemerintahan daerah',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Asas', 'Arti (UU 23/2014)', 'Contoh'],
          baris: [
            ['Desentralisasi', 'Penyerahan urusan pemerintahan oleh pusat kepada daerah otonom', 'Daerah mengelola pendidikan dasar'],
            ['Dekonsentrasi', 'Pelimpahan sebagian urusan pusat kepada gubernur sebagai wakil pemerintah pusat atau instansi vertikal', 'Kantor wilayah kementerian'],
            ['Tugas pembantuan', 'Penugasan dari pusat atau daerah ke daerah di bawahnya untuk melaksanakan urusan tertentu', 'Daerah membantu program pusat di wilayahnya'],
          ],
        },
        {
          tipe: 'poin',
          butir: [
            'Urusan absolut (pusat): politik luar negeri, pertahanan, keamanan, yudikatif, moneter, dan fiskal nasional.',
            'Urusan konkuren: dibagi antara pusat, provinsi, dan kabupaten/kota, misalnya pendidikan dan kesehatan.',
            'Urusan pemerintahan umum: kewenangan presiden yang pelaksanaannya di daerah dijalankan gubernur dan bupati/wali kota (Pasal 25 UU 23/2014), dibiayai APBN.',
          ],
        },
      ],
    },
    {
      judul: '3. Hubungan pusat dan daerah',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Gubernur berkedudukan sebagai wakil pemerintah pusat di daerah, sekaligus kepala daerah provinsi.',
            'Bupati/wali kota bertanggung jawab kepada menteri melalui gubernur dalam melaksanakan urusan pemerintahan umum.',
            'DPRD memiliki fungsi legislasi, anggaran, dan pengawasan terhadap kepala daerah.',
            'Keuangan daerah bersumber dari pendapatan asli daerah, dana transfer, dan lain-lain pendapatan yang sah.',
            'Perselisihan kewenangan diselesaikan melalui musyawarah dan mekanisme pengawasan sesuai UU 23/2014; bukan melalui Mahkamah Konstitusi.',
          ],
        },
        {
          tipe: 'contoh',
          soal:
            'Pemerintah daerah ingin mengatur sendiri izin pertambangan tanpa berkoordinasi dengan pemerintah pusat. Penilaian yang tepat adalah...',
          pembahasan:
            'Izin pertambangan bersinggungan dengan urusan yang kewenangannya diatur bersama pusat, sehingga daerah harus mengikuti pembagian urusan. Otonomi bukan kemerdekaan penuh; daerah tetap terikat kerangka NKRI.',
        },
        {
          tipe: 'contoh',
          soal: 'Lembaga yang mengawasi kinerja kepala daerah dan penggunaan anggaran daerah adalah...',
          pembahasan:
            'DPRD, melalui fungsi pengawasan dan fungsi anggaran. Kepala daerah juga diawasi oleh pemerintah pusat melalui mekanisme evaluasi.',
        },
      ],
    },
  ],
  rujukan: [
    'UUD 1945, Pasal 1, Pasal 18, Pasal 18A, dan Pasal 18B',
    'UU 23/2014 tentang Pemerintahan Daerah, Pasal 1 dan Pasal 25',
    'KepmenPANRB 674/2026, Lampiran I huruf F (materi TWK empat konsensus kebangsaan)',
  ],
}

export default materi
