import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'twk-uud-1945',
  judul: 'UUD 1945: Amandemen dan Lembaga Negara',
  kategori: 'TWK',
  subtopik: 'TWK-UUD',
  ringkasan:
    'Empat amandemen 1999–2002, lembaga negara sesudah perubahan, dan pasal yang paling sering ditanyakan.',
  estimasiMenit: 14,
  bagian: [
    {
      judul: '1. Empat amandemen dalam satu tabel',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Amandemen', 'Tahun', 'Pokok perubahan'],
          baris: [
            ['Pertama', '1999', 'Masa jabatan presiden 5 tahun dan maksimal dua periode; pembatasan kekuasaan'],
            ['Kedua', '2000', 'Pemerintahan daerah, DPR, wilayah negara, hak asasi manusia'],
            ['Ketiga', '2001', 'Bentuk negara, kedaulatan rakyat, MPR, DPD, pemilu, pemberhentian presiden'],
            ['Keempat', '2002', 'MA, komisi yudisial, pendidikan, perekonomian, perubahan UUD'],
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Cara mengingat cepat',
          teks:
            'Urutkan dari yang paling "kepresidenan" ke yang paling "kelembagaan": 1999 masa jabatan, 2000 daerah dan HAM, 2001 lembaga perwakilan, 2002 peradilan dan ekonomi.',
        },
      ],
    },
    {
      judul: '2. Lembaga negara sesudah amandemen',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'MPR: terdiri atas anggota DPR dan DPD; melantik presiden dan wakil presiden serta mengubah UUD.',
            'DPR: fungsi legislasi, anggaran, dan pengawasan; memberi persetujuan atas undang-undang tertentu.',
            'DPD: mengajukan dan membahas rancangan yang berkaitan dengan daerah, tidak ikut memutus UU.',
            'Presiden: kepala negara dan kepala pemerintahan, memegang kekuasaan pemerintahan menurut UUD.',
            'MA: kekuasaan kehakiman tertinggi di bawah undang-undang; MK menguji UU terhadap UUD.',
            'KY: mengawasi perilaku hakim; tidak mengadili perkara.',
            'BPK: memeriksa pengelolaan keuangan negara, hasilnya diserahkan ke DPR dan DPD.',
          ],
        },
      ],
    },
    {
      judul: '3. Pasal yang sering keluar',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Pasal', 'Isi ringkas'],
          baris: [
            ['Pasal 1 ayat (2)', 'Kedaulatan berada di tangan rakyat dan dilaksanakan menurut UUD'],
            ['Pasal 1 ayat (3)', 'Negara Indonesia adalah negara hukum'],
            ['Pasal 7', 'Presiden dan wakil presiden memegang jabatan 5 tahun dan dapat dipilih kembali satu kali'],
            ['Pasal 18', 'Pemerintahan daerah mengurus sendiri urusan menurut asas otonomi dan tugas pembantuan'],
            [
              'Pasal 22',
              'Dalam hal ihwal kegentingan yang memaksa, Presiden berhak menetapkan peraturan pemerintah pengganti undang-undang; harus mendapat persetujuan DPR',
            ],
            ['Pasal 24', 'Kekuasaan kehakiman merdeka untuk menyelenggarakan peradilan'],
            [
              'Pasal 31',
              'Setiap warga negara berhak mendapat pendidikan; wajib mengikuti pendidikan dasar dan pemerintah wajib membiayainya',
            ],
            ['Pasal 33', 'Perekonomian disusun sebagai usaha bersama berdasarkan asas kekeluargaan'],
          ],
        },
      ],
    },
    {
      judul: '4. Contoh soal dan pembahasan',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Lembaga negara yang berwenang menguji undang-undang terhadap UUD 1945 adalah...',
          pembahasan:
            'Mahkamah Konstitusi (Pasal 24C). MA menguji peraturan di bawah undang-undang terhadap undang-undang, bukan UU terhadap UUD. Soal sering menukar kedua kewenangan ini, jadi baca objek yang diuji dengan teliti.',
        },
        {
          tipe: 'contoh',
          soal:
            'Presiden dan wakil presiden dapat diberhentikan dalam masa jabatannya apabila terbukti melakukan pelanggaran hukum. Prosesnya dimulai dari...',
          pembahasan:
            'Dewan Perwakilan Rakyat mengajukan usul pemberhentian kepada MPR, setelah melalui pemeriksaan Mahkamah Konstitusi atas pendapat DPR. Urutannya DPR → MK → MPR, bukan MK → DPR → MPR.',
        },
      ],
    },
  ],
  rujukan: [
    'UUD Negara Republik Indonesia Tahun 1945 (naskah kompilasi, JDIH DPR RI)',
    'KepmenPANRB 674/2026, Lampiran I huruf F (materi TWK empat konsensus kebangsaan)',
  ],
}

export default materi
