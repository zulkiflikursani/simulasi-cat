/**
 * Soal teks pendukung paket figural FR-050-T02 (analogi) dan FR-050-T03
 * (klasifikasi): 20 TWK (posisi 1..20) + 10 TKP (posisi 41..50).
 *
 * Dipakai paket FR-050-T02 (figural analogi). Paket FR-050-T03 memakai set
 * sendiri di fr-figural-text-t03.mjs agar tidak ada soal yang muncul di dua
 * paket. Bagian TIU tiap paket berbeda: analogi vs klasifikasi.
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
    external_id: `FR-TEXT-TWK-${String(position).padStart(3, '0')}`,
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
    external_id: `FR-TEXT-TKP-${String(position).padStart(3, '0')}`,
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
    'Musyawarah penentuan lokasi pos ronda hanya dihadiri warga RW 1, sehingga warga RW 2 keberatan terhadap hasilnya. Sikap kepala dusun yang paling sesuai dengan nilai sila keempat Pancasila adalah ...',
    {
      A: 'Menegaskan bahwa hasil musyawarah sudah final dan tidak dapat diubah',
      B: 'Mengundang kembali warga RW 2 dengan waktu yang layak, membuka ruang tanggapan, lalu memusyawarahkan ulang keputusan',
      C: 'Menyerahkan keputusan lokasi pos ronda kepada perangkat RT masing-masing',
      D: 'Menetapkan lokasi sambil mencatat keberatan warga RW 2 sebagai arsip',
      E: 'Membatalkan seluruh rencana pos ronda agar tidak ada pihak yang keberatan',
    },
    'B',
    'Sila keempat menuntut musyawarah yang melibatkan pihak berkepentingan dan keputusan yang dapat dipertanggungjawabkan. Mengundang kembali warga RW 2 dengan waktu layak menjaga partisipasi tanpa memaksakan keputusan yang belum diterima.'
  ),
  twk(
    2,
    'TWK-PAN',
    'Posyandu rutin dijadwalkan pada waktu ibadah utama warga, sehingga sebagian ibu sulit hadir. Penyesuaian yang paling sesuai dengan nilai sila kedua Pancasila adalah ...',
    {
      A: 'Menjalankan jadwal asli agar program tetap teratur',
      B: 'Menunggu warga yang bersangkutan hadir meskipun terlambat',
      C: 'Menawarkan jadwal alternatif atau layanan kunjungan agar semua warga tetap mendapat layanan',
      D: 'Membatasi layanan hanya bagi warga yang hadir tepat waktu',
      E: 'Menyerahkan seluruh layanan kesehatan warga kepada klinik terdekat',
    },
    'C',
    'Sila kedua menghendaki perlakuan adil dan bermartabat bagi setiap warga. Jadwal alternatif atau kunjungan menjaga akses layanan tanpa merendahkan kelompok yang terkendala waktu ibadah.'
  ),
  twk(
    3,
    'TWK-UUD',
    'Lembaga negara yang berwenang menguji undang-undang terhadap Undang-Undang Dasar Negara Republik Indonesia Tahun 1945 adalah ...',
    {
      A: 'Mahkamah Agung',
      B: 'Mahkamah Konstitusi',
      C: 'Dewan Perwakilan Rakyat',
      D: 'Komisi Yudisial',
      E: 'Majelis Permusyawaratan Rakyat',
    },
    'B',
    'Pasal 24C ayat (1) UUD 1945 memberi Mahkamah Konstitusi kewenangan menguji undang-undang terhadap UUD. Mahkamah Agung menguji peraturan perundang-undangan di bawah undang-undang.'
  ),
  twk(
    4,
    'TWK-UUD',
    'Menteri negara diangkat dan diberhentikan oleh Presiden. Ketentuan tersebut terdapat dalam ...',
    {
      A: 'Pasal 17 ayat (2) UUD 1945',
      B: 'Pasal 14 ayat (1) UUD 1945',
      C: 'Pasal 22 ayat (1) UUD 1945',
      D: 'Pasal 24 ayat (2) UUD 1945',
      E: 'Pasal 30 ayat (1) UUD 1945',
    },
    'A',
    'Pasal 17 ayat (2) UUD 1945 menyatakan menteri diangkat dan diberhentikan oleh Presiden. Pasal 14 mengatur grasi, amnesti, abolisi, dan rehabilitasi.'
  ),
  twk(
    5,
    'TWK-UUD',
    'Pasal 27 ayat (1) UUD 1945 menegaskan bahwa setiap warga negara ...',
    {
      A: 'wajib ikut serta dalam upaya pembelaan negara',
      B: 'bersamaan kedudukannya di dalam hukum dan pemerintahan',
      C: 'berhak memeluk agama dan beribadat menurut agamanya',
      D: 'wajib mengikuti pendidikan dasar',
      E: 'berhak atas pekerjaan dan penghidupan yang layak',
    },
    'B',
    'Pasal 27 ayat (1) menjamin kesamaan kedudukan warga negara di dalam hukum dan pemerintahan. Kewajiban bela negara diatur pada Pasal 27 ayat (3), sedangkan Pasal 27 ayat (2) mengatur hak atas pekerjaan dan penghidupan yang layak.'
  ),
  twk(
    6,
    'TWK-UUD',
    'Pemilihan umum dilaksanakan secara langsung, umum, bebas, rahasia, jujur, dan adil. Ketentuan tersebut ditegaskan dalam ...',
    {
      A: 'Pasal 22E ayat (1) UUD 1945',
      B: 'Pasal 19 ayat (1) UUD 1945',
      C: 'Pasal 20A ayat (1) UUD 1945',
      D: 'Pasal 23E ayat (1) UUD 1945',
      E: 'Pasal 28D ayat (3) UUD 1945',
    },
    'A',
    'Pasal 22E ayat (1) UUD 1945 menyebut pemilihan umum dilaksanakan secara langsung, umum, bebas, rahasia, jujur, dan adil. Pasal 19 mengatur keanggotaan DPR dan cara pemilihannya.'
  ),
  twk(
    7,
    'TWK-PEMDA',
    'Urusan pemerintahan konkuren terdiri atas urusan wajib dan urusan pilihan. Contoh urusan pemerintahan pilihan yang menjadi kewenangan daerah adalah ...',
    {
      A: 'pendidikan',
      B: 'kesehatan',
      C: 'pekerjaan umum dan penataan ruang',
      D: 'kelautan dan perikanan',
      E: 'ketertiban umum dan ketenteraman masyarakat',
    },
    'D',
    'Kelautan dan perikanan termasuk urusan pilihan karena tidak semua daerah memiliki potensi tersebut. Pendidikan, kesehatan, pekerjaan umum, serta ketertiban umum termasuk urusan wajib yang berkaitan dengan pelayanan dasar.'
  ),
  twk(
    8,
    'TWK-NAS',
    'Rumusan dasar negara dalam Piagam Jakarta tanggal 22 Juni 1945 kemudian diubah pada bagian sila pertama menjadi ...',
    {
      A: 'Ketuhanan Yang Maha Esa',
      B: 'Ketuhanan dengan kewajiban menjalankan syariat Islam bagi pemeluknya',
      C: 'Kemanusiaan yang adil dan beradab',
      D: 'Persatuan Indonesia',
      E: 'Keadilan sosial bagi seluruh rakyat Indonesia',
    },
    'A',
    'Sila pertama Piagam Jakarta diubah menjadi "Ketuhanan Yang Maha Esa" agar mencakup seluruh pemeluk agama di Indonesia sebelum disahkan pada 18 Agustus 1945.'
  ),
  twk(
    9,
    'TWK-NAS',
    'Warga di sebuah perumahan berasal dari suku dan agama yang berbeda. Sikap yang paling mencerminkan sila ketiga Pancasila ketika lingkungan dilanda banjir adalah ...',
    {
      A: 'Membantu hanya warga yang memiliki latar belakang sama',
      B: 'Menunggu bantuan pemerintah tanpa bergotong royong',
      C: 'Bergotong royong membersihkan lingkungan tanpa membedakan latar belakang warga',
      D: 'Memprioritaskan warga yang paling mampu agar bantuannya besar',
      E: 'Menyarankan warga pindah agar tidak perlu kerja bakti',
    },
    'C',
    'Sila ketiga menempatkan persatuan di atas perbedaan. Gotong royong tanpa membedakan suku dan agama memperkuat persatuan sekaligus meringankan beban warga.'
  ),
  twk(
    10,
    'TWK-BTK',
    'Kalimat yang paling efektif adalah ...',
    {
      A: 'Para hadirin sekalian dipersilakan untuk dapat duduk kembali.',
      B: 'Hadirin dipersilakan duduk kembali.',
      C: 'Semua para peserta agar kiranya dapat berkumpul.',
      D: 'Banyak para warga saling bantu-membantu membersihkan selokan.',
      E: 'Kegiatan kerja bakti tersebut adalah merupakan kegiatan rutin.',
    },
    'B',
    '"Hadirin" sudah bermakna jamak sehingga tidak perlu "para" atau "sekalian". Kalimat efektif menghindari pemborosan kata dan bentuk yang berlebihan.'
  ),
  twk(
    11,
    'TWK-BTK',
    'Kelompok kata baku seluruhnya terdapat pada ...',
    {
      A: 'analisa, praktek, obyek',
      B: 'analisis, praktik, objek',
      C: 'analisis, praktek, obyek',
      D: 'analisa, praktik, objek',
      E: 'analisis, praktik, obyek',
    },
    'B',
    'Bentuk baku menurut KBBI adalah analisis, praktik, dan objek. Bentuk analisa, praktek, dan obyek merupakan bentuk tidak baku.'
  ),
  twk(
    12,
    'TWK-NETRALITAS',
    'Seorang ASN diundang menghadiri kegiatan kampanye salah satu peserta pemilu oleh tokoh masyarakat di wilayahnya. Sikap yang paling tepat adalah ...',
    {
      A: 'Hadir karena undangan berasal dari tokoh masyarakat setempat',
      B: 'Menolak dengan sopan dan menjelaskan kewajiban netralitas ASN dalam pemilu',
      C: 'Hadir tanpa menggunakan atribut dinas agar tidak terlihat',
      D: 'Mengirim anggota keluarga sebagai perwakilan',
      E: 'Menghadiri kegiatan lalu meminta maaf setelahnya',
    },
    'B',
    'ASN wajib menjaga netralitas dalam pemilu sesuai UU ASN dan peraturan disiplin PNS. Kehadiran pada kegiatan kampanye, dengan atau tanpa atribut dinas, tetap menunjukkan keberpihakan.'
  ),
  twk(
    13,
    'TWK-ANTIKORUPSI',
    'Seorang pejabat menerima hadiah dari perusahaan rekanan setelah kontrak proyek ditandatangani. Menurut ketentuan pemberantasan tindak pidana korupsi, langkah yang wajib dilakukan adalah ...',
    {
      A: 'Menyimpan hadiah sebagai kenang-kenangan tanpa melapor',
      B: 'Melaporkan penerimaan gratifikasi kepada KPK paling lambat 30 hari kerja sejak diterima',
      C: 'Membagikan hadiah kepada rekan kerja agar tidak dianggap milik pribadi',
      D: 'Mengembalikan hadiah setelah satu tahun berjalan',
      E: 'Menyerahkan hadiah kepada panitia proyek',
    },
    'B',
    'Pasal 12C UU Nomor 20 Tahun 2001 mewajibkan penerima gratifikasi melaporkannya kepada KPK paling lambat 30 hari kerja sejak tanggal gratifikasi diterima.'
  ),
  twk(
    14,
    'TWK-BELA',
    'Landasan konstitusional kewajiban warga negara ikut serta dalam upaya pembelaan negara adalah ...',
    {
      A: 'Pasal 27 ayat (3) UUD 1945',
      B: 'Pasal 28A UUD 1945',
      C: 'Pasal 30 ayat (2) UUD 1945',
      D: 'Pasal 31 ayat (1) UUD 1945',
      E: 'Pasal 33 ayat (3) UUD 1945',
    },
    'A',
    'Pasal 27 ayat (3) menyatakan setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara. Pasal 30 mengatur pertahanan dan keamanan negara secara kelembagaan.'
  ),
  twk(
    15,
    'TWK-LEMBAGA',
    'Fungsi pengawasan Dewan Perwakilan Rakyat terhadap pemerintah dilaksanakan melalui ...',
    {
      A: 'hak interpelasi, hak angket, dan hak menyatakan pendapat',
      B: 'hak budget, hak inisiatif, dan hak amandemen',
      C: 'hak grasi, hak amnesti, dan hak abolisi',
      D: 'hak yudisial, hak eksekutif, dan hak legislatif',
      E: 'hak otonomi, hak dekonsentrasi, dan hak tugas pembantuan',
    },
    'A',
    'Pasal 20A ayat (2) UUD 1945 menyebut DPR memiliki hak interpelasi, hak angket, dan hak menyatakan pendapat sebagai wujud fungsi pengawasan.'
  ),
  twk(
    16,
    'TWK-UUD',
    'Menurut Pasal 24 ayat (2) UUD 1945, kekuasaan kehakiman dilakukan oleh ...',
    {
      A: 'sebuah Mahkamah Agung dan badan peradilan di bawahnya serta sebuah Mahkamah Konstitusi',
      B: 'sebuah Komisi Yudisial dan sebuah Mahkamah Agung',
      C: 'sebuah Mahkamah Konstitusi dan sebuah Komisi Yudisial',
      D: 'sebuah Mahkamah Agung dan sebuah Komisi Yudisial',
      E: 'sebuah pengadilan negeri dan sebuah pengadilan tinggi',
    },
    'A',
    'Pasal 24 ayat (2) menempatkan Mahkamah Agung beserta badan peradilan di bawahnya dan Mahkamah Konstitusi sebagai penyelenggara kekuasaan kehakiman. Komisi Yudisial mengawasi perilaku hakim, bukan menyelenggarakan peradilan.'
  ),
  twk(
    17,
    'TWK-PAN',
    'Bantuan sosial di sebuah kelurahan hanya diterima warga yang dekat dengan petugas. Tindakan yang paling mencerminkan sila kelima Pancasila adalah ...',
    {
      A: 'Membiarkan karena penerima sudah ditetapkan',
      B: 'Meninjau ulang data penerima dan menyalurkan bantuan sesuai kriteria yang berlaku',
      C: 'Menambah penerima dari kalangan kerabat petugas',
      D: 'Menghentikan seluruh bantuan agar tidak menimbulkan kecemburuan',
      E: 'Menyerahkan daftar penerima kepada warga yang paling vokal',
    },
    'B',
    'Sila kelima menuntut keadilan sosial bagi seluruh rakyat. Peninjauan data dan penyaluran sesuai kriteria memastikan bantuan diberikan secara adil dan dapat dipertanggungjawabkan.'
  ),
  twk(
    18,
    'TWK-PEMDA',
    'Lembaga di desa yang berfungsi menampung dan menyalurkan aspirasi masyarakat serta mengawasi kinerja kepala desa adalah ...',
    {
      A: 'Badan Permusyawaratan Desa',
      B: 'Lembaga Pemberdayaan Masyarakat Desa',
      C: 'Badan Usaha Milik Desa',
      D: 'Forum Musyawarah Desa',
      E: 'Karang Taruna',
    },
    'A',
    'Badan Permusyawaratan Desa (BPD) menampung dan menyalurkan aspirasi masyarakat serta mengawasi kinerja kepala desa. LPM berperan sebagai mitra pemberdayaan, sedangkan BUM Desa adalah badan usaha milik desa.'
  ),
  twk(
    19,
    'TWK-ANTIKORUPSI',
    'Ketentuan pokok yang mengatur tindak pidana korupsi di Indonesia terdapat dalam ...',
    {
      A: 'UU Nomor 31 Tahun 1999 jo. UU Nomor 20 Tahun 2001',
      B: 'UU Nomor 28 Tahun 1999',
      C: 'UU Nomor 30 Tahun 2002',
      D: 'UU Nomor 5 Tahun 2014',
      E: 'UU Nomor 14 Tahun 2008',
    },
    'A',
    'UU Nomor 31 Tahun 1999 sebagaimana diubah dengan UU Nomor 20 Tahun 2001 memuat rumusan tindak pidana korupsi. UU Nomor 30 Tahun 2002 mengatur KPK, bukan rumusan tindak pidananya.'
  ),
  twk(
    20,
    'TWK-NAS',
    'Sumpah Pemuda 28 Oktober 1928 menegaskan tekad ...',
    {
      A: 'satu tanah air, satu bangsa, dan satu bahasa',
      B: 'satu partai, satu ideologi, dan satu pemimpin',
      C: 'satu pemerintahan, satu undang-undang, dan satu tentara',
      D: 'satu agama, satu suku, dan satu budaya',
      E: 'satu ekonomi, satu mata uang, dan satu pasar',
    },
    'A',
    'Sumpah Pemuda mengikrarkan satu tanah air Indonesia, satu bangsa Indonesia, dan menjunjung bahasa persatuan Indonesia — dasar persatuan yang melampaui perbedaan daerah.'
  ),
]

export const tkpRecords = [
  tkp(
    41,
    'TKP-PELAYANAN',
    'Seorang warga melapor lewat telepon karena dokumen yang dijanjikan belum diterima, sedangkan telepon berkali-kali tidak diangkat petugas lain. Tindakan Anda sebagai petugas layanan adalah ...',
    {
      A: 'Menyarankan warga mengirim ulang permohonan tanpa memeriksa sistem',
      B: 'Memeriksa riwayat pengiriman, menjelaskan penyebab keterlambatan, dan memberi kepastian waktu penyelesaian',
      C: 'Mencatat laporan warga tanpa memeriksa lebih lanjut',
      D: 'Meminta warga datang ke kantor pada hari lain tanpa penjelasan',
      E: 'Mengalihkan panggilan ke nomor lain tanpa memastikan ada yang menerima',
    },
    { A: 1, B: 5, C: 2, D: 2, E: 1 },
    'Pelayanan prima menuntut verifikasi, penjelasan yang jelas, dan kepastian waktu penyelesaian. Pemeriksaan riwayat pengiriman serta komitmen waktu menyelesaikan masalah warga, bukan memindahkannya.',
    {
      A: 'Menyuruh mengirim ulang membebani warga dan tidak mencari penyebabnya.',
      B: 'Verifikasi, penjelasan, dan kepastian waktu menyelesaikan masalah secara tuntas.',
      C: 'Mencatat tanpa tindak lanjut membuat laporan tidak berkembang.',
      D: 'Meminta datang tanpa penjelasan menambah beban dan ketidakpastian warga.',
      E: 'Mengalihkan tanpa memastikan penerima membuat warga terputar-putar.',
    }
  ),
  tkp(
    42,
    'TKP-INTEGRITAS',
    'Atasan Anda meminta Anda mendampingi kegiatan kampanye salah satu peserta pemilu dengan alasan tugas kedinasan. Sikap Anda adalah ...',
    {
      A: 'Memenuhi permintaan karena berasal dari atasan',
      B: 'Menolak dengan sopan, menjelaskan kewajiban netralitas ASN, dan menawarkan menyelesaikan pekerjaan dinas lain',
      C: 'Hadir tanpa membawa atribut agar tidak terlihat',
      D: 'Mendelegasikan kepada rekan kerja tanpa menjelaskan alasan',
      E: 'Tidak hadir dan tidak memberi penjelasan kepada atasan',
    },
    { A: 1, B: 5, C: 2, D: 2, E: 3 },
    'Netralitas ASN tidak dapat dikesampingkan atas dasar perintah lisan. Penolakan yang santun disertai penjelasan aturan dan tawaran solusi menjaga profesionalitas sekaligus hubungan kerja.',
    {
      A: 'Perintah atasan tidak membenarkan pelanggaran netralitas ASN.',
      B: 'Menolak santun dengan alasan aturan dan tawaran solusi paling profesional.',
      C: 'Kehadiran tetap menunjukkan keberpihakan meski tanpa atribut.',
      D: 'Mendelegasikan tanpa penjelasan memindahkan masalah ke rekan kerja.',
      E: 'Menghindar tanpa penjelasan menimbulkan kesalahpahaman, meski tidak melanggar netralitas.',
    }
  ),
  tkp(
    43,
    'TKP-KERJASAMA',
    'Rekan satu tim belum menyelesaikan bagian laporannya padahal tenggat dua hari lagi, sementara bagian Anda sudah selesai. Tindakan Anda adalah ...',
    {
      A: 'Menyelesaikan bagian rekan tanpa memberi tahu agar laporan cepat selesai',
      B: 'Menanyakan kendala rekan, membantu menyusun prioritas, dan membagi pekerjaan yang masih bisa diselesaikan bersama',
      C: 'Melaporkan keterlambatan rekan kepada atasan tanpa berdiskusi',
      D: 'Menunggu rekan selesai tanpa menawarkan bantuan',
      E: 'Menyusun laporan tanpa bagian rekan',
    },
    { A: 3, B: 5, C: 2, D: 2, E: 1 },
    'Kerja sama efektif dibangun melalui komunikasi dan pembagian tugas yang jelas. Membantu mengurai kendala rekan menyelamatkan tenggat tanpa mengambil alih tanggung jawabnya.',
    {
      A: 'Mengambil alih tanpa komunikasi berisiko menimbulkan kesalahan dan merusak kepercayaan.',
      B: 'Komunikasi, prioritas, dan pembagian tugas menyelamatkan hasil tim.',
      C: 'Melapor tanpa berdiskusi menutup peluang penyelesaian di dalam tim.',
      D: 'Menunggu pasif membiarkan tenggat terlewat.',
      E: 'Laporan tidak lengkap merugikan seluruh tim.',
    }
  ),
  tkp(
    44,
    'TKP-TIK',
    'Sistem informasi pelayanan tiba-tiba tidak dapat diakses saat antrean warga panjang. Tindakan Anda adalah ...',
    {
      A: 'Menyuruh warga pulang dan kembali esok hari',
      B: 'Memberi tahu kondisi sistem, mencatat data warga secara manual, dan memberi estimasi waktu perbaikan',
      C: 'Menunggu sistem pulih tanpa memberi informasi kepada warga',
      D: 'Mencoba beberapa kali tanpa berkoordinasi dengan tim teknis',
      E: 'Mengarahkan warga ke loket lain yang juga tidak melayani',
    },
    { A: 1, B: 5, C: 1, D: 2, E: 2 },
    'Pemanfaatan TIK dalam pelayanan harus disertai rencana lanjutan saat terjadi gangguan. Pencatatan manual dan informasi yang jelas menjaga layanan tetap berjalan.',
    {
      A: 'Memulangkan warga memutus layanan yang seharusnya tetap berjalan.',
      B: 'Informasi, pencatatan manual, dan estimasi waktu menjaga layanan dan kepercayaan warga.',
      C: 'Diam tanpa informasi membuat warga menunggu tanpa kepastian.',
      D: 'Pengulangan tanpa koordinasi tidak mempercepat perbaikan.',
      E: 'Mengarahkan ke loket yang juga tidak melayani membuang waktu warga.',
    }
  ),
  tkp(
    45,
    'TKP-ORIENTASI PELAYANAN',
    'Antrean pelayanan panjang dan seorang lansia tampak kesulitan berdiri lama. Tindakan Anda adalah ...',
    {
      A: 'Mengikuti urutan antrean tanpa pengecualian',
      B: 'Menawarkan kursi dan memprioritaskan lansia sesuai ketentuan layanan prioritas',
      C: 'Meminta lansia pulang dan diwakilkan keluarga',
      D: 'Meminta lansia menunggu di luar ruangan',
      E: 'Meminta petugas keamanan mengatur sendiri',
    },
    { A: 2, B: 5, C: 1, D: 1, E: 2 },
    'Orientasi pelayanan berarti peka terhadap kebutuhan pengguna. Layanan prioritas bagi lansia merupakan bagian dari standar pelayanan publik, bukan bentuk pengecualian yang merugikan.',
    {
      A: 'Urutan ketat mengabaikan kebutuhan khusus yang diatur standar layanan.',
      B: 'Kursi dan prioritas lansia sesuai standar pelayanan sekaligus menjaga martabat.',
      C: 'Memulangkan lansia membuat layanan bergantung pada kehadiran keluarga.',
      D: 'Menempatkan lansia di luar ruangan memperburuk kondisinya.',
      E: 'Melepas tanggung jawab ke petugas keamanan tidak menyelesaikan kebutuhan lansia.',
    }
  ),
  tkp(
    46,
    'TKP-JEJARING KERJA',
    'Instansi lain membutuhkan data yang Anda miliki untuk pelayanan bersama, tetapi data tersebut belum diverifikasi. Tindakan Anda adalah ...',
    {
      A: 'Mengirim seluruh data mentah tanpa verifikasi',
      B: 'Memverifikasi data lebih dahulu, mengirim bagian yang sudah valid, dan menjelaskan bagian yang masih diproses',
      C: 'Menolak memberikan data tanpa penjelasan',
      D: 'Meminta instansi lain mengambil sendiri ke arsip',
      E: 'Mengirim data setelah menunggu permintaan kedua',
    },
    { A: 2, B: 5, C: 1, D: 1, E: 2 },
    'Jejaring kerja membutuhkan pertukaran data yang akurat dan aman. Verifikasi sebelum berbagi melindungi kualitas layanan dan kerahasiaan data.',
    {
      A: 'Data mentah berisiko menyesatkan dan membocorkan informasi yang belum layak dibagi.',
      B: 'Verifikasi, pengiriman bertahap, dan penjelasan menjaga akurasi serta kepercayaan mitra.',
      C: 'Menolak tanpa alasan memutus kerja sama antarinstansi.',
      D: 'Melempar pengambilan data ke pihak lain mengabaikan kewajiban pengelolaan data.',
      E: 'Menunda sampai diminta dua kali memperlambat pelayanan bersama.',
    }
  ),
  tkp(
    47,
    'TKP-SOSIAL BUDAYA',
    'Sebagian warga menolak program kesehatan karena dianggap bertentangan dengan kebiasaan setempat. Tindakan Anda adalah ...',
    {
      A: 'Melanjutkan program sesuai rencana tanpa menjelaskan',
      B: 'Berdiskusi dengan tokoh setempat, menjelaskan manfaat program, dan menyesuaikan cara penyampaian agar sesuai budaya warga',
      C: 'Meminta aparat memaksa warga mengikuti program',
      D: 'Menghentikan program karena warga menolak',
      E: 'Mengalihkan program ke desa lain yang menerima',
    },
    { A: 1, B: 5, C: 1, D: 2, E: 2 },
    'Pendekatan sosial budaya menempatkan masyarakat sebagai mitra. Dialog dengan tokoh dan penyesuaian cara penyampaian meningkatkan penerimaan tanpa memaksakan kehendak.',
    {
      A: 'Melanjutkan tanpa penjelasan memperlebar penolakan warga.',
      B: 'Dialog, penjelasan manfaat, dan penyesuaian budaya membuat program diterima.',
      C: 'Paksaan melanggar prinsip pelayanan yang partisipatif.',
      D: 'Menghentikan program menghilangkan manfaat yang dibutuhkan warga.',
      E: 'Memindahkan program meninggalkan masalah penerimaan di desa tersebut.',
    }
  ),
  tkp(
    48,
    'TKP-PROFESIONALISME',
    'Atasan meminta laporan dipercepat, tetapi sebagian data dari unit lain belum lengkap. Tindakan Anda adalah ...',
    {
      A: 'Mengirim laporan dengan data yang dikira-kira agar tidak terlambat',
      B: 'Mengirim bagian yang sudah lengkap, menandai data yang belum tersedia, dan menyampaikan perkiraan waktu pelengkapannya',
      C: 'Menunda seluruh laporan sampai semua data lengkap tanpa memberi kabar',
      D: 'Meminta perpanjangan waktu tanpa menjelaskan kendala',
      E: 'Menyalin data laporan periode sebelumnya',
    },
    { A: 1, B: 5, C: 2, D: 2, E: 1 },
    'Profesionalisme menuntut kejujuran atas keterbatasan data. Laporan bertahap dengan penandaan yang jelas menjaga keputusan tetap berbasis data yang sahih.',
    {
      A: 'Data kira-kira menyesatkan pengambil keputusan.',
      B: 'Laporan bertahap dengan penandaan dan estimasi waktu paling bertanggung jawab.',
      C: 'Menunda tanpa kabar menghambat keputusan atasan.',
      D: 'Meminta perpanjangan tanpa alasan tidak memberi solusi.',
      E: 'Menyalin data lama menyajikan informasi yang tidak berlaku.',
    }
  ),
  tkp(
    49,
    'TKP-ANTIRADIKALISME',
    'Rekan kerja menyebarkan pesan yang menghasut kebencian terhadap kelompok tertentu di grup percakapan kantor. Tindakan Anda adalah ...',
    {
      A: 'Membiarkan karena bukan urusan Anda',
      B: 'Mengingatkan secara pribadi, menolak menyebarkan ulang, dan melaporkan kepada atasan atau kanal pengaduan resmi',
      C: 'Membalas dengan pesan yang lebih keras agar rekan jera',
      D: 'Keluar dari grup tanpa memberi penjelasan',
      E: 'Meneruskan pesan ke grup lain untuk meminta pendapat',
    },
    { A: 1, B: 5, C: 1, D: 2, E: 1 },
    'Ujaran kebencian bertentangan dengan nilai integritas dan persatuan. Mengingatkan, tidak menyebarkan ulang, dan melaporkan melalui kanal resmi adalah langkah yang tepat.',
    {
      A: 'Membiarkan membuat pesan kebencian terus beredar.',
      B: 'Mengingatkan, menolak menyebar ulang, dan melapor menutup penyebaran secara bertanggung jawab.',
      C: 'Membalas dengan kekerasan verbal memperbesar konflik.',
      D: 'Keluar dari grup tidak menghentikan penyebaran pesan.',
      E: 'Meneruskan pesan justru memperluas ujaran kebencian.',
    }
  ),
  tkp(
    50,
    'TKP-KONFLIK-KEPENTINGAN',
    'Kerabat Anda mengikuti proses pengadaan barang di instansi tempat Anda bekerja, dan Anda menjadi salah satu anggota tim penilai. Tindakan Anda adalah ...',
    {
      A: 'Tetap menilai secara objektif tanpa memberi tahu siapa pun',
      B: 'Melaporkan potensi konflik kepentingan kepada atasan dan mengundurkan diri dari tim penilai',
      C: 'Memberi tahu kerabat agar menyiapkan dokumen terbaik',
      D: 'Menilai dengan sedikit keunggulan agar kerabat tidak kecewa',
      E: 'Meminta rekan lain menilai seluruh dokumen tanpa menjelaskan alasan',
    },
    { A: 3, B: 5, C: 1, D: 1, E: 2 },
    'Konflik kepentingan wajib dihindari dan dilaporkan. Mengundurkan diri dari tim penilai mencegah keputusan yang tidak netral dan menjaga kepercayaan publik.',
    {
      A: 'Objektivitas pribadi tidak menghapus potensi konflik yang harus dilaporkan.',
      B: 'Melapor dan mundur dari tim penilai adalah tindakan paling netral dan akuntabel.',
      C: 'Memberi informasi kepada kerabat melanggar kerahasiaan proses pengadaan.',
      D: 'Memberi keunggulan merupakan penyalahgunaan wewenang.',
      E: 'Memindahkan penilaian tanpa alasan tidak transparan dan tetap menyisakan konflik.',
    }
  ),
]
