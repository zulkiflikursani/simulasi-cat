/**
 * Soal teks paket FR-050-T03 (figural klasifikasi): 20 TWK (posisi 1..20) dan
 * 10 TKP (posisi 41..50). Berbeda dari set FR-050-T02 agar tidak ada soal yang
 * muncul di dua paket.
 */

const COMMON = {
  version: 1,
  author: 'Tim Konten',
  reviewer: 'Tim Kurikulum',
  review_status: 'APPROVED',
  source_refs: ['Field report SKD CPNS 2024 (rangkuman peserta)'],
  image_url: null,
  image_alt_text: null,
  fast_track: null,
}

function twk(position, subtopic_code, stem, options, correct_option, explanation) {
  return {
    ...COMMON,
    external_id: `FR-TEXT3-TWK-${String(position).padStart(3, '0')}`,
    category: 'TWK',
    subtopic_code,
    question_type: 'SINGLE_CHOICE',
    package_position: position,
    cognitive_level: 'L3',
    difficulty: 'MEDIUM',
    stem,
    options,
    answer_key: { correct_option },
    explanation,
  }
}

function tkp(position, subtopic_code, stem, options, scores, explanation, option_rationales) {
  return {
    ...COMMON,
    external_id: `FR-TEXT3-TKP-${String(position).padStart(3, '0')}`,
    category: 'TKP',
    subtopic_code,
    question_type: 'TKP',
    package_position: position,
    cognitive_level: 'L3',
    difficulty: 'MEDIUM',
    stem,
    options,
    answer_key: {
      score_a: scores.A,
      score_b: scores.B,
      score_c: scores.C,
      score_d: scores.D,
      score_e: scores.E,
    },
    explanation,
    option_rationales,
  }
}

export const twkRecords = [
  twk(
    1,
    'TWK-PAN',
    'Warga meminta balai desa dipakai untuk kegiatan keagamaan satu agama setiap pekan, sedangkan warga agama lain juga membutuhkan tempat kegiatan. Sikap kepala desa yang sesuai sila pertama Pancasila adalah ...',
    {
      A: 'Menolak seluruh kegiatan keagamaan di balai desa',
      B: 'Mengatur jadwal bergilir yang adil dan terbuka bagi semua kelompok agama',
      C: 'Mengizinkan hanya kegiatan agama yang dianut mayoritas warga',
      D: 'Menyewakan balai desa kepada kelompok yang mampu membayar',
      E: 'Meminta semua warga beribadah di rumah tanpa menggunakan fasilitas umum',
    },
    'B',
    'Sila pertama menuntut penghormatan atas kemajemukan agama. Jadwal bergilir yang adil memberi ruang ibadah bagi semua kelompok tanpa memberi keistimewaan kepada salah satunya.'
  ),
  twk(
    2,
    'TWK-PAN',
    'Musyawarah penetapan prioritas pembangunan desa diwarnai perdebatan antar dusun. Sikap yang mencerminkan sila keempat Pancasila adalah ...',
    {
      A: 'Menghentikan musyawarah lalu memutuskan sendiri sebagai pimpinan',
      B: 'Mendengarkan semua usulan, menyepakati kriteria bersama, lalu memutuskan melalui musyawarah',
      C: 'Memilih usulan dusun yang penduduknya paling banyak tanpa berdiskusi',
      D: 'Menunda keputusan tanpa batas waktu sampai semua pihak setuju',
      E: 'Menyerahkan seluruh keputusan kepada camat',
    },
    'B',
    'Sila keempat menghendaki keputusan yang lahir dari musyawarah dengan kriteria yang jelas dan disepakati, sehingga hasilnya dapat diterima semua pihak.'
  ),
  twk(
    3,
    'TWK-PAN',
    'Bantuan pendidikan dari pemerintah daerah hanya diterima siswa dari sekolah tertentu. Tindakan yang sesuai sila kelima Pancasila adalah ...',
    {
      A: 'Membiarkan karena sekolah penerima sudah ditunjuk',
      B: 'Mengevaluasi kriteria penyaluran agar siswa yang berhak mendapat akses sesuai ketentuan',
      C: 'Meminta sekolah lain mengajukan permohonan sendiri tanpa panduan',
      D: 'Menghentikan program bantuan karena menimbulkan kecemburuan',
      E: 'Mengalihkan anggaran bantuan ke kegiatan seremonial',
    },
    'B',
    'Sila kelima menuntut keadilan sosial. Evaluasi kriteria memastikan bantuan sampai kepada siswa yang berhak, bukan hanya yang dekat dengan pengelola program.'
  ),
  twk(
    4,
    'TWK-UUD',
    'Lembaga negara yang berwenang menguji peraturan daerah terhadap undang-undang adalah ...',
    {
      A: 'Mahkamah Agung',
      B: 'Mahkamah Konstitusi',
      C: 'Menteri Dalam Negeri',
      D: 'Dewan Perwakilan Rakyat Daerah',
      E: 'Gubernur',
    },
    'A',
    'Pasal 24A ayat (1) UUD 1945 memberi Mahkamah Agung kewenangan menguji peraturan perundang-undangan di bawah undang-undang, termasuk peraturan daerah. Pengujian undang-undang terhadap UUD menjadi kewenangan Mahkamah Konstitusi.'
  ),
  twk(
    5,
    'TWK-UUD',
    'Pasal 28D ayat (1) UUD 1945 menjamin hak setiap orang atas ...',
    {
      A: 'pengakuan, jaminan, perlindungan, dan kepastian hukum yang adil serta perlakuan yang sama di hadapan hukum',
      B: 'kebebasan berserikat, berkumpul, dan mengeluarkan pendapat',
      C: 'hidup sejahtera lahir dan batin serta tempat tinggal yang layak',
      D: 'memperoleh suaka politik dari negara lain',
      E: 'memeluk agama dan beribadat menurut agamanya',
    },
    'A',
    'Pasal 28D ayat (1) menjamin pengakuan, jaminan, perlindungan, dan kepastian hukum yang adil serta perlakuan yang sama di hadapan hukum. Hak berserikat diatur Pasal 28E, hak memeluk agama Pasal 29.'
  ),
  twk(
    6,
    'TWK-UUD',
    'Kewajiban pemerintah membiayai pendidikan dasar diatur dalam ...',
    {
      A: 'Pasal 31 ayat (2) UUD 1945',
      B: 'Pasal 31 ayat (4) UUD 1945',
      C: 'Pasal 32 ayat (1) UUD 1945',
      D: 'Pasal 33 ayat (2) UUD 1945',
      E: 'Pasal 34 ayat (1) UUD 1945',
    },
    'A',
    'Pasal 31 ayat (2) menyatakan setiap warga negara wajib mengikuti pendidikan dasar dan pemerintah wajib membiayainya. Pasal 31 ayat (4) mengatur anggaran pendidikan minimal 20 persen dari APBN dan APBD.'
  ),
  twk(
    7,
    'TWK-LEMBAGA',
    'Lembaga negara yang memeriksa pengelolaan dan tanggung jawab keuangan negara adalah ...',
    {
      A: 'Badan Pemeriksa Keuangan',
      B: 'Kementerian Keuangan',
      C: 'Badan Pengawasan Keuangan dan Pembangunan',
      D: 'Komisi Yudisial',
      E: 'Ombudsman Republik Indonesia',
    },
    'A',
    'Pasal 23E ayat (1) UUD 1945 menugaskan Badan Pemeriksa Keuangan memeriksa pengelolaan dan tanggung jawab keuangan negara. Kementerian Keuangan adalah pengelola, bukan pemeriksa eksternal.'
  ),
  twk(
    8,
    'TWK-LEMBAGA',
    'Komisi Yudisial berwenang ...',
    {
      A: 'mengusulkan pengangkatan hakim agung dan menjaga kehormatan serta keluhuran martabat hakim',
      B: 'memutus sengketa hasil pemilihan umum',
      C: 'menguji undang-undang terhadap UUD',
      D: 'menetapkan anggaran pendapatan dan belanja negara',
      E: 'mengawasi pelaksanaan otonomi daerah',
    },
    'A',
    'Pasal 24B UUD 1945 memberi Komisi Yudisial kewenangan mengusulkan pengangkatan hakim agung serta menjaga kehormatan dan keluhuran martabat hakim.'
  ),
  twk(
    9,
    'TWK-NETRALITAS',
    'Seorang ASN diminta menjadi pengurus sebuah partai politik oleh koleganya. Sikap yang tepat adalah ...',
    {
      A: 'Menerima karena kegiatan partai tidak mengganggu pekerjaan',
      B: 'Menolak karena ASN dilarang menjadi anggota atau pengurus partai politik',
      C: 'Menerima dengan jabatan sebatas anggota biasa',
      D: 'Menerima tetapi tidak pernah hadir dalam kegiatan partai',
      E: 'Meminta izin atasan secara lisan agar dianggap sah',
    },
    'B',
    'UU ASN melarang pegawai ASN menjadi anggota atau pengurus partai politik. Keterlibatan dalam kepengurusan partai merusak netralitas dan independensi ASN.'
  ),
  twk(
    10,
    'TWK-NETRALITAS',
    'Menjelang pemilu, seorang ASN membagikan unggahan yang mendukung salah satu pasangan calon melalui akun media sosial pribadinya. Perbuatan tersebut ...',
    {
      A: 'diperbolehkan karena akun pribadi bukan akun instansi',
      B: 'melanggar kewajiban netralitas ASN',
      C: 'diperbolehkan selama dilakukan di luar jam kerja',
      D: 'sah apabila tidak memakai atribut dinas',
      E: 'hanya dilarang bagi pejabat struktural',
    },
    'B',
    'Netralitas ASN berlaku juga di ruang digital. Membagikan dukungan kepada peserta pemilu menunjukkan keberpihakan dan termasuk pelanggaran netralitas.'
  ),
  twk(
    11,
    'TWK-BTK',
    'Kalimat yang menggunakan ejaan dan tanda baca dengan tepat adalah ...',
    {
      A: 'Ia berkata, "Saya akan datang besok."',
      B: 'Ia berkata "saya akan datang besok".',
      C: 'Ia berkata: "saya akan datang besok".',
      D: 'Ia berkata, "saya akan datang besok".',
      E: 'Ia berkata; "Saya akan datang besok."',
    },
    'A',
    'Kutipan langsung diawali huruf kapital dan dipisahkan dengan tanda koma, serta diakhiri tanda baca di dalam tanda petik.'
  ),
  twk(
    12,
    'TWK-BTK',
    'Kata serapan yang baku seluruhnya terdapat pada ...',
    {
      A: 'frekuensi, kualitas, aktivitas',
      B: 'frekwensi, kwalitas, aktifitas',
      C: 'frekuensi, kwalitas, aktifitas',
      D: 'frekwensi, kualitas, aktivitas',
      E: 'frekwensi, kwalitas, aktivitas',
    },
    'A',
    'Bentuk baku menurut KBBI adalah frekuensi, kualitas, dan aktivitas. Penulisan frekwensi, kwalitas, dan aktifitas tidak baku.'
  ),
  twk(
    13,
    'TWK-NAS',
    'Berdirinya Boedi Oetomo pada 20 Mei 1908 dikenang sebagai penanda ...',
    {
      A: 'Kebangkitan Nasional',
      B: 'Sumpah Pemuda',
      C: 'berdirinya Republik Indonesia',
      D: 'berakhirnya masa penjajahan',
      E: 'lahirnya politik luar negeri bebas aktif',
    },
    'A',
    'Boedi Oetomo dipandang sebagai awal pergerakan nasional modern, sehingga 20 Mei diperingati sebagai Hari Kebangkitan Nasional. Sumpah Pemuda terjadi pada 28 Oktober 1928.'
  ),
  twk(
    14,
    'TWK-NAS',
    'Deklarasi Djuanda tahun 1957 penting bagi Indonesia karena ...',
    {
      A: 'menegaskan konsep negara kepulauan dengan laut di antara pulau sebagai satu kesatuan wilayah',
      B: 'menetapkan batas darat dengan negara tetangga',
      C: 'menghapus wilayah perairan dari kedaulatan negara',
      D: 'mengubah rumusan dasar negara',
      E: 'membentuk komando pertahanan laut',
    },
    'A',
    'Deklarasi Djuanda menegaskan bahwa laut di antara pulau-pulau Indonesia merupakan bagian dari wilayah negara, yang kemudian menjadi dasar konsep wawasan nusantara dan negara kepulauan.'
  ),
  twk(
    15,
    'TWK-BELA',
    'Sistem pertahanan negara Indonesia bersifat semesta, artinya ...',
    {
      A: 'melibatkan seluruh warga negara, wilayah, dan sumber daya nasional',
      B: 'hanya melibatkan TNI sebagai kekuatan utama',
      C: 'diserahkan kepada negara sahabat melalui perjanjian',
      D: 'dilaksanakan hanya ketika negara dalam keadaan perang',
      E: 'menjadi tanggung jawab pemerintah pusat semata',
    },
    'A',
    'Pasal 30 ayat (2) UUD 1945 menyatakan usaha pertahanan dan keamanan negara dilaksanakan melalui sistem pertahanan dan keamanan rakyat semesta, yaitu melibatkan seluruh warga negara, wilayah, dan sumber daya nasional.'
  ),
  twk(
    16,
    'TWK-PEMDA',
    'Pelimpahan wewenang dari gubernur sebagai wakil pemerintah pusat kepada instansi vertikal di daerah disebut ...',
    {
      A: 'dekonsentrasi',
      B: 'desentralisasi',
      C: 'tugas pembantuan',
      D: 'sentralisasi',
      E: 'otonomi seluas-luasnya',
    },
    'A',
    'Dekonsentrasi adalah pelimpahan wewenang pemerintah pusat kepada gubernur sebagai wakil pemerintah pusat atau kepada instansi vertikal. Desentralisasi menyerahkan urusan menjadi kewenangan daerah otonom.'
  ),
  twk(
    17,
    'TWK-PEMDA',
    'Pemerintah daerah turut melaksanakan urusan pemerintah pusat yang bukan kewenangannya dengan kewajiban melaporkan pelaksanaannya. Asas tersebut disebut ...',
    {
      A: 'tugas pembantuan',
      B: 'dekonsentrasi',
      C: 'desentralisasi',
      D: 'sentralisasi',
      E: 'subsidiaritas',
    },
    'A',
    'Tugas pembantuan adalah penugasan dari pemerintah pusat kepada daerah untuk melaksanakan urusan tertentu disertai kewajiban melaporkan dan mempertanggungjawabkannya.'
  ),
  twk(
    18,
    'TWK-ANTIKORUPSI',
    'Penyelenggara negara wajib menyampaikan Laporan Harta Kekayaan Penyelenggara Negara kepada ...',
    {
      A: 'Komisi Pemberantasan Korupsi',
      B: 'Badan Pemeriksa Keuangan',
      C: 'Kementerian Keuangan',
      D: 'Ombudsman Republik Indonesia',
      E: 'Kementerian Pendayagunaan Aparatur Negara',
    },
    'A',
    'Kewajiban LHKPN bagi penyelenggara negara dilaporkan kepada Komisi Pemberantasan Korupsi sebagai bagian dari pencegahan korupsi.'
  ),
  twk(
    19,
    'TWK-ANTIKORUPSI',
    'Pejabat yang menyalahgunakan kewenangan untuk menguntungkan diri sendiri atau orang lain sehingga merugikan keuangan negara dapat dijerat ...',
    {
      A: 'Pasal 3 UU Nomor 31 Tahun 1999 jo. UU Nomor 20 Tahun 2001',
      B: 'Pasal 372 KUHP tentang penggelapan',
      C: 'Pasal 263 KUHP tentang pemalsuan surat',
      D: 'UU Nomor 28 Tahun 1999 tentang penyelenggaraan negara',
      E: 'UU Nomor 5 Tahun 2014 tentang ASN',
    },
    'A',
    'Pasal 3 UU Nomor 31 Tahun 1999 jo. UU Nomor 20 Tahun 2001 mengatur penyalahgunaan wewenang yang merugikan keuangan negara. Pasal 372 KUHP mengatur penggelapan tanpa unsur jabatan.'
  ),
  twk(
    20,
    'TWK-UUD',
    'Majelis Permusyawaratan Rakyat berwenang ...',
    {
      A: 'mengubah dan menetapkan Undang-Undang Dasar',
      B: 'mengangkat Presiden tanpa melalui pemilihan umum',
      C: 'membubarkan partai politik',
      D: 'menguji undang-undang terhadap UUD',
      E: 'menetapkan anggaran pendapatan dan belanja negara',
    },
    'A',
    'Pasal 3 ayat (1) UUD 1945 memberi MPR kewenangan mengubah dan menetapkan Undang-Undang Dasar. Pengujian undang-undang menjadi kewenangan Mahkamah Konstitusi.'
  ),
]

export const tkpRecords = [
  tkp(
    41,
    'TKP-PELAYANAN',
    'Seorang warga penyandang disabilitas netra kesulitan mengisi formulir layanan digital di loket. Tindakan Anda adalah ...',
    {
      A: 'Meminta warga meminta bantuan keluarganya di rumah',
      B: 'Mendampingi pengisian formulir, menyediakan format yang dapat diakses, dan memastikan data terisi benar',
      C: 'Mengisi formulir sendiri tanpa menanyakan data warga',
      D: 'Mengarahkan warga ke loket lain yang lebih lengkap',
      E: 'Menunda pelayanan sampai ada petugas khusus disabilitas',
    },
    { A: 1, B: 5, C: 2, D: 2, E: 2 },
    'Pelayanan publik wajib inklusif. Pendampingan dan format yang aksesibel memastikan warga penyandang disabilitas memperoleh layanan tanpa bergantung pada pihak lain.',
    {
      A: 'Memulangkan warga membuat layanan bergantung pada keluarga.',
      B: 'Pendampingan dan format aksesibel memberi layanan setara dan bermartabat.',
      C: 'Mengisi tanpa bertanya berisiko menimbulkan data yang salah.',
      D: 'Mengalihkan loket menambah hambatan yang tidak perlu.',
      E: 'Menunda layanan membuat hak warga tertunda tanpa alasan kuat.',
    }
  ),
  tkp(
    42,
    'TKP-INTEGRITAS',
    'Seorang pengusaha menawarkan uang agar permohonan izin perusahaannya diproses lebih cepat di luar prosedur. Tindakan Anda adalah ...',
    {
      A: 'Menerima uang karena tidak merugikan pihak lain',
      B: 'Menolak tawaran, menjelaskan prosedur yang berlaku, dan melaporkan upaya tersebut kepada atasan',
      C: 'Menerima uang namun tetap memproses sesuai urutan',
      D: 'Mendiamkan tawaran dan mempercepat proses tanpa mengambil uang',
      E: 'Menunda permohonan agar pengusaha menarik tawarannya',
    },
    { A: 1, B: 5, C: 1, D: 2, E: 2 },
    'Menerima imbalan untuk mempercepat layanan termasuk gratifikasi dan suap. Menolak, menjelaskan prosedur, serta melaporkan menjaga integritas dan kepastian layanan.',
    {
      A: 'Menerima uang tetap merupakan penerimaan yang tidak sah.',
      B: 'Penolakan, penjelasan prosedur, dan pelaporan adalah tindakan paling berintegritas.',
      C: 'Menerima uang meski proses sesuai urutan tetap pelanggaran.',
      D: 'Mempercepat tanpa uang tetap melanggar prosedur layanan.',
      E: 'Menunda permohonan bukan penyelesaian dan merugikan pemohon lain.',
    }
  ),
  tkp(
    43,
    'TKP-KERJASAMA',
    'Dua tim kerja berbeda pendapat tentang metode pengumpulan data untuk kegiatan bersama. Tindakan Anda adalah ...',
    {
      A: 'Memilih metode tim Anda karena sudah biasa dipakai',
      B: 'Memfasilitasi diskusi dengan membandingkan kelebihan tiap metode dan menyepakati kriteria bersama',
      C: 'Melaporkan perselisihan kepada pimpinan agar diputuskan',
      D: 'Menjalankan kedua metode sekaligus tanpa kesepakatan',
      E: 'Membiarkan masing-masing tim bekerja sendiri',
    },
    { A: 2, B: 5, C: 2, D: 2, E: 1 },
    'Perbedaan pendapat diselesaikan dengan dialog berbasis data. Membandingkan metode dan menyepakati kriteria menghasilkan keputusan bersama yang dapat dipertanggungjawabkan.',
    {
      A: 'Memilih metode sendiri mengabaikan masukan tim lain.',
      B: 'Diskusi berbasis perbandingan dan kriteria menghasilkan kesepakatan yang kuat.',
      C: 'Melapor tanpa upaya penyelesaian melepas tanggung jawab ke pimpinan.',
      D: 'Menjalankan dua metode tanpa kesepakatan memboroskan sumber daya.',
      E: 'Bekerja sendiri-sendiri menghilangkan manfaat kerja sama.',
    }
  ),
  tkp(
    44,
    'TKP-TIK',
    'Data pribadi warga tersebar di grup percakapan internal petugas. Tindakan Anda adalah ...',
    {
      A: 'Membiarkan karena grup bersifat internal',
      B: 'Meminta data dihapus dari grup, melaporkan kejadian kepada atasan, dan mengusulkan prosedur pengiriman data yang aman',
      C: 'Meneruskan data ke grup lain agar seragam',
      D: 'Menghapus data dari ponsel sendiri tanpa memberi tahu siapa pun',
      E: 'Menunggu ada keluhan dari warga sebelum bertindak',
    },
    { A: 1, B: 5, C: 1, D: 2, E: 2 },
    'Perlindungan data pribadi menuntut tindakan cepat saat terjadi kebocoran. Meminta penghapusan, melapor, dan memperbaiki prosedur mencegah penyebaran lebih luas.',
    {
      A: 'Grup internal tetap bukan kanal resmi berbagi data pribadi.',
      B: 'Penghapusan, pelaporan, dan perbaikan prosedur menutup kebocoran secara menyeluruh.',
      C: 'Meneruskan data memperluas kebocoran.',
      D: 'Menghapus di satu perangkat tidak menarik data yang sudah tersebar.',
      E: 'Menunggu keluhan membuat kebocoran berlanjut tanpa kendali.',
    }
  ),
  tkp(
    45,
    'TKP-ORIENTASI PELAYANAN',
    'Keluhan tentang lambatnya layanan di unit Anda menjadi perbincangan di media sosial. Tindakan Anda adalah ...',
    {
      A: 'Mengabaikan karena media sosial bukan kanal resmi pengaduan',
      B: 'Memverifikasi keluhan, memperbaiki penyebabnya, dan menyampaikan tanggapan resmi yang jelas',
      C: 'Meminta unggahan dihapus tanpa menjelaskan penyebab masalah',
      D: 'Membalas bahwa pengadu tidak memahami prosedur',
      E: 'Menunggu atasan memberi instruksi tanpa melakukan pemeriksaan',
    },
    { A: 1, B: 5, C: 2, D: 1, E: 2 },
    'Orientasi pelayanan menuntut respons cepat dan perbaikan nyata. Verifikasi, perbaikan penyebab, dan tanggapan resmi menjaga kepercayaan publik.',
    {
      A: 'Mengabaikan keluhan publik memperburuk citra layanan.',
      B: 'Verifikasi, perbaikan, dan tanggapan resmi menyelesaikan akar masalah.',
      C: 'Meminta penghapusan tanpa perbaikan hanya menutupi masalah.',
      D: 'Menyalahkan pengadu memperburuk hubungan dengan masyarakat.',
      E: 'Menunggu instruksi membuat masalah berlarut.',
    }
  ),
  tkp(
    46,
    'TKP-JEJARING KERJA',
    'Mitra instansi lambat merespons permintaan data yang dibutuhkan untuk tenggat pekan ini. Tindakan Anda adalah ...',
    {
      A: 'Menghentikan pekerjaan sampai data diterima',
      B: 'Menghubungi mitra dengan ringkasan kebutuhan dan tenggat, serta menyiapkan jalur eskalasi yang sopan',
      C: 'Melaporkan mitra kepada pimpinan tanpa menghubungi mereka',
      D: 'Menggunakan data lama sebagai pengganti tanpa keterangan',
      E: 'Meminta rekan lain menghubungi mitra tersebut',
    },
    { A: 1, B: 5, C: 2, D: 1, E: 2 },
    'Jejaring kerja efektif dijaga dengan komunikasi yang jelas dan berjenjang. Ringkasan kebutuhan, tenggat, dan eskalasi sopan mempercepat respons tanpa merusak hubungan.',
    {
      A: 'Menghentikan pekerjaan membuat tenggat terancam.',
      B: 'Komunikasi jelas dan eskalasi sopan adalah langkah paling efektif.',
      C: 'Melapor tanpa menghubungi mitra melewati penyelesaian langsung.',
      D: 'Data lama tanpa keterangan menyesatkan pengguna data.',
      E: 'Melempar tugas ke rekan tidak menyelesaikan akar keterlambatan.',
    }
  ),
  tkp(
    47,
    'TKP-SOSIAL BUDAYA',
    'Seorang staf baru dari daerah lain belum memahami kebiasaan warga setempat sehingga komunikasinya sering menimbulkan salah paham. Tindakan Anda adalah ...',
    {
      A: 'Membiarkan staf tersebut belajar sendiri',
      B: 'Mendampinginya, menjelaskan norma dan kebiasaan setempat, serta memberi contoh cara berkomunikasi yang tepat',
      C: 'Memindahkan staf tersebut ke bagian yang tidak berhadapan dengan warga',
      D: 'Menegurnya di depan warga agar cepat berubah',
      E: 'Menggantikannya pada setiap pertemuan dengan warga',
    },
    { A: 1, B: 5, C: 2, D: 1, E: 2 },
    'Kepekaan sosial budaya dibangun melalui pendampingan. Menjelaskan norma setempat dan memberi contoh membantu staf baru beradaptasi tanpa merendahkan martabatnya.',
    {
      A: 'Membiarkan sendiri memperpanjang salah paham.',
      B: 'Pendampingan dan contoh konkret mempercepat adaptasi secara bermartabat.',
      C: 'Memindahkan staf menghindari masalah tanpa membangun kemampuan.',
      D: 'Menegur di depan warga mempermalukan staf dan memperkeruh suasana.',
      E: 'Menggantikan terus-menerus menghambat tugas staf tersebut.',
    }
  ),
  tkp(
    48,
    'TKP-PROFESIONALISME',
    'Anda menemukan kesalahan angka pada laporan yang sudah dikirim kepada atasan. Tindakan Anda adalah ...',
    {
      A: 'Mendiamkan karena laporan sudah diterima',
      B: 'Segera menyampaikan koreksi beserta data yang benar dan penjelasan penyebabnya kepada atasan',
      C: 'Menunggu atasan menyadari sendiri kesalahan itu',
      D: 'Mengubah laporan tanpa memberi tahu agar tidak menimbulkan pertanyaan',
      E: 'Menyalahkan rekan yang menyiapkan data',
    },
    { A: 1, B: 5, C: 1, D: 2, E: 1 },
    'Profesionalisme menuntut keterbukaan terhadap kesalahan. Koreksi cepat dengan data yang benar mencegah keputusan keliru dan menjaga kepercayaan atasan.',
    {
      A: 'Mendiamkan membiarkan keputusan diambil berdasarkan data salah.',
      B: 'Koreksi cepat dan transparan adalah tindakan paling profesional.',
      C: 'Menunggu atasan menyadari memperbesar risiko keputusan keliru.',
      D: 'Mengubah tanpa pemberitahuan menghilangkan jejak perbaikan.',
      E: 'Menyalahkan rekan tidak menyelesaikan kesalahan data.',
    }
  ),
  tkp(
    49,
    'TKP-ANTIRADIKALISME',
    'Rekan kerja mengajak Anda menolak kegiatan sosial warga karena dianggap berasal dari kelompok yang berbeda keyakinan. Tindakan Anda adalah ...',
    {
      A: 'Mengikuti ajakan agar tidak dianggap berbeda pendapat',
      B: 'Menolak ajakan, menjelaskan pentingnya sikap toleran, dan tetap mengikuti kegiatan sesuai tugas',
      C: 'Diam saja dan tidak mengikuti kegiatan apa pun',
      D: 'Mengajak rekan lain menolak kegiatan tersebut bersama-sama',
      E: 'Melaporkan rekan tanpa pernah menegur atau berdialog',
    },
    { A: 1, B: 5, C: 2, D: 1, E: 3 },
    'Sikap intoleran bertentangan dengan nilai persatuan dan pelayanan publik yang inklusif. Menolak ajakan dengan penjelasan yang santun menjaga toleransi tanpa memutus hubungan kerja.',
    {
      A: 'Mengikuti ajakan berarti ikut menyebarkan sikap intoleran.',
      B: 'Penolakan disertai penjelasan dan tetap bertugas adalah sikap paling tepat.',
      C: 'Diam dan tidak ikut membuat tugas terbengkalai.',
      D: 'Mengajak menolak bersama memperluas konflik.',
      E: 'Melapor tanpa dialog melewati upaya perbaikan yang wajar.',
    }
  ),
  tkp(
    50,
    'TKP-KONFLIK-KEPENTINGAN',
    'Atasan meminta Anda memilih vendor pemenang, padahal Anda mengetahui vendor tersebut memiliki hubungan keluarga dengan atasan. Tindakan Anda adalah ...',
    {
      A: 'Memenuhi permintaan karena merupakan kewenangan atasan',
      B: 'Menolak menilai secara pribadi, melaporkan potensi konflik kepentingan ke unit pengawasan, dan meminta penilai lain',
      C: 'Menilai seluruh vendor secara formal lalu memilih yang diminta',
      D: 'Memilih vendor lain tanpa menjelaskan alasan kepada siapa pun',
      E: 'Menunda proses pengadaan sampai atasan tidak menanyakan lagi',
    },
    { A: 1, B: 5, C: 1, D: 2, E: 2 },
    'Konflik kepentingan harus dilaporkan dan keputusan diambil oleh pihak yang netral. Melapor ke unit pengawasan serta meminta penilai lain melindungi proses pengadaan dan diri sendiri.',
    {
      A: 'Perintah atasan tidak membenarkan keputusan yang tidak netral.',
      B: 'Pelaporan dan pengalihan penilaian adalah langkah paling akuntabel.',
      C: 'Menilai secara formal lalu memilih yang diminta tetap penyalahgunaan.',
      D: 'Memilih vendor lain tanpa penjelasan tidak transparan.',
      E: 'Menunda tanpa penyelesaian memperlambat pengadaan dan tidak menyelesaikan konflik.',
    }
  ),
]
