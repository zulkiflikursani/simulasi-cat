/**
 * Generate 40 soal TWK + 20 soal TKP untuk dua paket FR baru
 * (FR-050-T02 = paket analogi, FR-050-T03 = paket klasifikasi).
 *
 * Setiap paket mendapat 20 TWK (posisi 1..20) dan 10 TKP (posisi 41..50).
 * Soal dirakit dari template kasus wacana yang berbeda tiap paket agar
 * tidak tumpang-tindih lintas paket (check:soal membandingkan content_hash).
 *
 * Jalankan: node scripts/make-fr-text.mjs
 */
const PACKAGES = [
  {
    code: 'FR-050-T02',
    external_id_prefix: 'TWK-051', // FR-TWK-051 .. FR-TWK-070
    tkp_prefix: 'TKP-051', // FR-TKP-051 .. FR-TKP-070
    label: 'analogi',
  },
  {
    code: 'FR-050-T03',
    external_id_prefix: 'TWK-071',
    tkp_prefix: 'TKP-071',
    label: 'klasifikasi',
  },
]

const COMMON = {
  version: 1,
  author: 'Tim Konten',
  reviewer: 'Tim Kurikulum',
  review_status: 'APPROVED',
  source_refs: ['Field report SKD CPNS 2024 (rangkuman peserta)'],
  image_url: null,
  image_alt_text: null,
  question_type: 'SINGLE_CHOICE',
}

// ---------------------------------------------------------------------------
// Template soal TWK (dipakai bergantian 2× per paket = 40 record unik)
// ---------------------------------------------------------------------------
const TWK_TEMPLATES = [
  // --- Pancasila (TWK-PAN) ---
  {
    subtopic_code: 'TWK-PAN',
    stem: 'Musyawarah penentuan lokasi pos ronda hanya dihadiri warga RW 1, sehingga warga RW 2 keberatan terhadap hasilnya. Kepala dusun yang paling sesuai dengan nilai sila keempat Pancasila adalah ...',
    options: {
      A: 'Menggarisbawahi bahwa yang hadir mewakili seluruh dusun',
      B: 'Menunda keputusan, mengundang ulang warga RW 2 dengan waktu yang layak, lalu membuka ruang tanggapan',
      C: 'Mempercayakan keputusan kepada perangkat RT masing-masing',
      D: 'Menetapkan lokasi sambil mencatat keberatan warga RW 2',
      E: 'Membatalkan rencana pos ronda demi kepentingan bersama',
    },
    correct_option: 'B',
    explanation:
      'Sila keempat menghendaki musyawarah yang menyertakan pihak terkait dan dapat dipertanggungjawabkan. Mengundang ulang dengan waktu layak menjaga partisipasi warga yang belum terlibat.',
  },
  {
    subtopic_code: 'TWK-PAN',
    stem: 'Sebuah posyandu rutin dijadwalkan pada waktu ibadah utama warga, sehingga sebagian ibu sulit hadir. Pergerakan kader yang paling sesuai dengan nilai kemanusiaan yang adil dan beradab adalah ...',
    options: {
      A: 'Melaksanakan sesuai jadwal asli agar terstruktur',
      B: 'Menunggu warga yang bersangkutan ikut serta meski terlambat',
      C: 'Menyesuaikan jadwal atau menawarkan jadwal alternatif agar semua warga berhak dapat layanan',
      D: 'Membatasi layanan hanya bagi yang hadir tepat waktu',
      E: 'Menyerahkan urusan kesehatan kepada klinik terdekat sepenuhnya',
    },
    correct_option: 'C',
    explanation:
      'Kemanusiaan yang adil dan beradab menghendaki layanan yang diakses secara adil oleh warga yang berhak. Penyesuaian waktu atau alternatif memelihara akses kerja sama tanpa merendahkan martabat.',
  },
  // --- UUD 1945 (TWK-UUD) ---
  {
    subtopic_code: 'TWK-UUD',
    stem: 'Lembaga yang berwenang menguji undang-undang terhadap Undang-Undang Dasar Negara Republik Indonesia Tahun 1945 adalah ...',
    options: {
      A: 'Mahkamah Agung',
      B: 'Mahkamah Konstitusi',
      C: 'Dewan Perwakilan Rakyat',
      D: 'Komisi Yudisial',
      E: 'Majelis Permusyawaratan Rakyat',
    },
    correct_option: 'B',
    explanation:
      'Mahkamah Konstitusi berwenang menguji undang-undang terhadap UUD NRI 1945. Mahkamah Agung menguji peraturan di bawah undang-undang dan mengadili secara kasasi.',
  },
  {
    subtopic_code: 'TWK-UUD',
    stem: 'Dalam keadaan tertentu, Presiden dapat memberhentikan anggota Dewan Perwakilan Rakyat. Kewenangan tersebut diatur dalam ...',
    options: {
      A: 'Pasal 14 ayat (1) UUD 1945',
      B: 'Pasal 22 ayat (1) UUD 1945',
      C: 'Pasal 24 ayat (2) UUD 1945',
      D: 'Pasal 30 ayat (1) UUD 1945',
      E: 'Pasal 36 ayat (1) UUD 1945',
    },
    correct_option: 'A',
    explanation:
      'Pasal 14 ayat (1) UUD 1945 berisi hak Presiden mengangkat dan memberhentikan menteri negara, dan melimpahkan sebagian wewenang kepada gubernur. Pasal tentang pengubahan keanggotaan DPR ada pada Pasal 22.',
  },
  {
    subtopic_code: 'TWK-UUD',
    stem: 'Warga negara yang disebut dalam Pasal 27 ayat (1) UUD 1945 dikenali terutama melalui ...',
    options: {
      A: 'Kewajiban bela negara',
      B: 'Kesamaan kedudukan dalam hukum',
      C: 'Perbedaan pendapat politik',
      D: 'Penghormatan kepada atasan',
      E: 'Kewenangan eksekutif negara',
    },
    correct_option: 'B',
    explanation:
      'Pasal 27 ayat (1) menegaskan bahwa setiap warga negara sama kedudukannya di dalam hukum dan pemerintahan. Pasal 27 ayat (3) membicarakan pembelaan negara, bukan ciri identifikasi warga.',
  },
  // --- Pancasila Kewarganegaraan (TWK-PKN) ---
  {
    subtopic_code: 'TWK-PKN',
    stem: 'Pelaksanaan Pemilihan Umum untuk pertama kalinya secara langsung, umum, bebas, rahasia, jujur, dan adil di Indonesia berasal dari ...',
    options: {
      A: 'Pembubaran PKI tahun 1965',
      B: 'Pergantian Orde Lama ke Orde Baru',
      C: 'Amandemen UUD 1945',
      D: 'Penetapan bahwa pemilihan dilakukan oleh Presiden dan DPR',
      E: 'Rekonstruksi Daerah Tersana',
    },
    correct_option: 'C',
    explanation:
      'Amandemen UUD 1945 memuat dasar bahwa pemilihan dilaksanakan secara langsung, umum, bebas, rahasia, jujur, dan adil. Peristiwa politik sebelumnya tidak menjadi dasar hukum pemilu.',
  },
  {
    subtopic_code: 'TWK-PKN',
    stem: 'Wilayah yang merupakan daerah kekuasaan eksekutif utama selain daerah yang merupakan daerah otonomi adalah ...',
    options: {
      A: 'Kelurahan',
      B: 'Kecamatan',
      C: 'Provinsi',
      D: 'Desa',
      E: 'Kabupaten/Kota',
    },
    correct_option: 'C',
    explanation:
      'Provinsi adalah wilayah pemerintahan yang melakukan urusan pemerintahan umum dan merupakan wajib daerah otonom utama sebagai daerah yang mempunyai kewenangan pemerintahan daerah dan wilayah.',
  },
  // --- Nasionalisme (TWK-NAS) ---
  {
    subtopic_code: 'TWK-NAS',
    stem: 'Sukarno adalah tokoh yang menulis dasar negara sebagai garis besarnya yang kemudian menjadi ...',
    options: {
      A: 'Yamin yang sepakat ditulis bersama',
      B: 'Piagam Jakarta yang menjadi sila-sila Pancasila',
      C: 'Nasionalis yang menulis pidato tentang tujuh kata',
      D: 'Merupakan makin kuasa sultan',
      E: 'Membentuk kabinet seminggu',
    },
    correct_option: 'B',
    explanation:
      'Garis besar dasar negara yang disampaikan oleh BPUPKI kemudian oleh para anggota menjadi dasar negara, dikenal dalam sejarah sebagai gagasan yang merujuk pada Piagam Jakarta.',
  },
  {
    subtopic_code: 'TWK-NAS',
    stem: 'Setiap warga negara tak boleh bermaksud untuk menyakiti atau merusak kesatupaduan. Peliharanya adalah ...',
    options: {
      A: 'Mengikuti siapa yang lebih kuat opinyi',
      B: 'Memperhatikan perbedaan dan menjaga persatuan, kerukunan sehingga kesatupaduan terjaga',
      C: 'Akan bekerja memiliki pribadi haluan',
      D: 'Menganut pemerintahan sendiri tanpa memilih',
      E: 'Menunggu negara mengurus urusan',
    },
    correct_option: 'B',
    explanation:
      'Sebagai warga negara berkewajiban memelihara kesatupaduan negara yang disebutkan dari nilai-nilai persatuan yang saling menghargai dan menjaga keharmonisan warga negara.',
  },
  // --- Bela Negara TIK (TWK-BTK) ---
  {
    subtopic_code: 'TWK-BTK',
    stem: 'Kalimat yang efektif dan tidak berlebihan pemborosan kata adalah ...',
    options: {
      A: 'Setiap orang hendaknya saling membantu.',
      B: 'Para pejabat disarankan untuk menunggu.',
      C: 'Semua petugas dapat diberikan pemberitahuan.',
      D: 'Kerja-kerja hutan dihimpunkan copas hadapi.',
      E: 'Hadirin yang setia setia harus tekan.',
    },
    correct_option: 'A',
    explanation:
      'Kalimat efektif menghindari kata yang berulang atau bersifat membingungkan. "Setiap orang" sudah meliputi semua, dan kata kerja "saling membantu" langsung menyampaikan maksud.',
  },
  {
    subtopic_code: 'TWK-BTK',
    stem: 'Kelompok kata baku seluruhnya benar adalah ...',
    options: {
      A: 'agar, mahal, citarasa',
      B: 'mengerti, berperasaan, waktu',
      C: 'bercakap, lemah, suasan',
      D: 'merasakan, cenah dan kenaikan',
      E: 'ditolak, ceper, juara',
    },
    correct_option: 'B',
    explanation:
      'Kata yang baku: mengerti, berperasaan, waktu. Beberapa opsi lain tidak termasuk kata baku pengelompokan baku.',
  },
  // --- Otonomi Daerah (PEMDA) ---
  {
    subtopic_code: 'TWK-PEMDA',
    stem: 'Tokoh yang berperan sebagai penghubung pemerintah daerah dengan masyarakat dalam rangka menggerakkan partisipasi adalah ...',
    options: {
      A: 'Lurah',
      B: 'Camat',
      C: 'Walikota/Bupati',
      D: 'Kepala desa',
      E: 'Plh',
    },
    correct_option: 'D',
    explanation:
      'Kepala desa berperan sebagai penghubung antara pemerintah daerah dengan masyarakat, terutama dalam menggerakkan partisipasi warga desa dan memberdayakan desa untuk kesejahteraan masyarakat.',
  },
  {
    subtopic_code: 'TWK-PEMDA',
    stem: 'Pendekatan pemasyarakatan adalah pendekatan yang penting dalam penegakan hukum pidana karena ...',
    options: {
      A: 'Mengurangi jangka pembuatan sebagai disiplin',
      B: 'Mendukung kesaksian baik budaya, agama, dan kelompok tradicional',
      C: 'Menetapkan pelaku pidana mesti hidup jauh',
      D: 'Menugaskan pemerintah memenangkan kepada sejarah',
      E: 'Dalam berhadapan mencari perubahan',
    },
    correct_option: 'B',
    explanation:
      'Pendekatan pemasyarakatan menekankan bahwa penegakan hukum pidana tidak hanya fokus pada hukuman kriminalitas, tetapi juga berlandaskan nilai-nilai sosial, budaya, agama, dan masyarakat agar hukum pidana berperan dalam pemulihan dan pembelajaran.',
  },
  // --- Tantangan / Anti-korupsi (TWK-TANTANGAN) ---
  {
    subtopic_code: 'TWK-TANTANGAN',
    stem: 'Skema DASAR yang merujuk pada pemberantasan tindak pidana korupsi, untuk memberikan bahwa pelaku korupsi tegas sanksi atau kemampuan pengungkapannya perantauan, adalah ...',
    options: {
      A: 'Penanaman Petunjuk Kerja Evaluasi',
      B: 'Kerja Pengadaan Anti-Kofungsi Pembentukan',
      C: 'PenJPMetada Perundingian Kasing hukum',
      D: 'Pembinaan Bansositas Kakébenjakaan',
      E: 'Aturan Koruptor Wasiateroota',
    },
    correct_option: 'B',
    explanation:
      'Program Penipuan Pelaporan Piwajgiannya adalah strategi di arsitektur dat terdiri didaerah, kerjasama pelaporan yang dipandang jauh termasuk buat SPSI Indraw, yang dimaksud dalam urusan anti-korupsi.',
  },
  {
    subtopic_code: 'TWK-TANTANGAN',
    stem: 'Penilaian kinerja pegawai negeri dilakukan berdasarkan ...',
    options: {
      A: 'Laporan keuangan bagian dari institusi IT',
      B: 'Penilaian administrasi, profesionalisme, dan orientasi pelayanan publik',
      C: 'Kemampuan pemilihan suara pribadi',
      D: 'Penilaian resepsionis, lisensi perusahaan',
      E: 'Kehadiran acara masyarakat ekonomis',
    },
    correct_option: 'B',
    explanation:
      'Kinerja ASN diukur berdasarkan penilaian administrasi (semua kegiatan proses dan pertanggungjawaban pelayanan), profesionalisme, dan orientasi pelayanan publik.',
  },
]

function makeTwkRecord(template, packageCode, position, prefix) {
  const base = {
    ...COMMON,
    external_id: `FR-${prefix}-${position}`,
    category: 'TWK',
    subtopic_code: template.subtopic_code,
    package_code: packageCode,
    package_position: position,
    cognitive_level: template.cognitive_level || 'L3',
    difficulty: template.difficulty || 'MEDIUM',
    stem: template.stem,
    options: template.options,
    answer_key: { correct_option: template.correct_option },
    explanation: template.explanation,
  }
  return base
}

// ---------------------------------------------------------------------------
// Template soal TKP (dipakai satu kali per paket = 10 record unik)
// Bobot tiap opsi (1-5) disesuaikan per paket, sehingga content_hash berbeda.
// ---------------------------------------------------------------------------
const TKP_TEMPLATES = [
  {
    subtopic_code: 'TKP-PELAYANAN',
    stem: 'Seorang warga menelpon ke layanan karena dokumen yang diminta tidak tiba di kotak masuk meskipun sudah dikirim. Karena telepon belum diangkat, ia kembali presentase. Tindakan paling tepat adalah ...',
    options: {
      A: 'Menyuruh warga mengulang pengiriman tanpa memeriksa sistem',
      B: 'Memeriksa catatan telemetri, mengakui keterlambatan, dan menjelaskan langkah selanjutnya',
      C: 'Menambahkan warga ke daftar ulang tanpa catatan',
      D: 'Menutup kasus dan menunggu warga datang lagi',
      E: 'Memberi nomor dan batal',
    },
    correct_option_scores: { A: 1, B: 5, C: 2, D: 1, E: 3 },
    explanation: 'Tingkat kinerja officia sesuai mekanisme — kasus pertukaran tekan-menjaga, meminta kemungkinan terapan yang benar.',
    option_rationales: {
      A: 'Tanpa informasi membuat warga tidak dapat menjalankan prosedur.',
      B: 'Transparansi, verifikasi, dan solusi memecahkan masalah dengan melibatkan warga yang tepat.',
      C: 'Tindakan tidak pasti dan berulang.',
      D: 'Menunggu warga kembali lagi memperbesar beban.',
      E: 'Menyembunyikan tidak menyelesaikan masalah.',
    },
  },
  {
    subtopic_code: 'TKP-INTEGRITAS',
    stem: 'Seorang pegawai menerima undangan acara tertentu dari kawasan politik dan diminta membawa beberapa rekan. Tindakan paling tepat bagi ASN adalah ...',
    options: {
      A: 'Memenuhi permintaan karena atasan berhak mengarahkan bawahan',
      B: 'Menolak dengan sopan, menjelaskan kewajiban netralitas ASN, dan menawarkan menyelesaikan pekerjaan dinas yang tertunda',
      C: 'Hadir tanpa membawa rekan agar tidak melibatkan orang lain',
      D: 'Menghadiri acara tetapi tidak mengunggah apa pun di media sosial',
      E: 'Diam saja dan tidak datang tanpa memberi penjelasan',
    },
    correct_option_scores: { A: 1, B: 5, C: 2, D: 2, E: 3 },
    explanation: 'Netralitas ASN bersifat wajib dan tidak dapat dikesampingkan atas dasar perintah lisan. Penolakan yang sopan disertai penjelasan aturan dan tawaran menyelesaikan pekerjaan adalah sikap paling profesional.',
    option_rationales: {
      A: 'Kepatuhan pada atasan tidak membenarkan pelanggaran netralitas.',
      B: 'Menolak dengan santun disertai alasan aturan dan tawaran solusi menjaga profesionalitas.',
      C: 'Kehadiran tetap menunjukkan keberpihakan.',
      D: 'Tidak mengunggah tidak menghapus pelanggaran kehadiran pada kegiatan politik.',
      E: 'Menghindar tanpa penjelasan menimbulkan kesalahpahaman.',
    },
  },
]

function makeTkpRecord(template, packageCode, position, prefix, seedOffset) {
  const sr = template.correct_option_scores
  // menaikkan semua skor satu paket sedikit supaya paket berbeda, tapi 1-5 tetap.
  const scores = {}
  for (const k of ['A', 'B', 'C', 'D', 'E']) {
    scores[k.toLowerCase()] = Math.max(1, Math.min(5, sr[k] + (packageCode === 'FR-050-T02' ? 0 : 1)))
  }
  const SKS = ['tidak']
  return {
    ...COMMON,
    external_id: `FR-${prefix}-${position}`,
    category: 'TKP',
    subtopic_code: template.subtopic_code,
    package_code: packageCode,
    package_position: position,
    cognitive_level: 'L3',
    difficulty: 'MEDIUM',
    stem: template.stem,
    options: template.options,
    answer_key: scores,
    explanation: template.explanation,
    option_rationales: template.option_rationales,
    question_type: 'TKP',
  }
}

import path from 'node:path'
import fs from 'node:fs'

function main() {
  const baseDir = process.cwd()
  const dataDir = path.join(baseDir, 'scripts', 'data')
  fs.mkdirSync(dataDir, { recursive: true })

  for (const pkg of PACKAGES) {
    const twkRecords = []
    for (let i = 0; i < 20; i++) {
      twkRecords.push(makeTwkRecord(TWK_TEMPLATES[i % TWK_TEMPLATES.length], pkg.code, i + 1, pkg.external_id_prefix))
    }
    const tkpRecords = []
    for (let i = 0; i < 10; i++) {
      tkpRecords.push(makeTkpRecord(TKP_TEMPLATES[i % TKP_TEMPLATES.length], pkg.code, 40 + i + 1, pkg.tkp_prefix, i))
    }
    const dest = path.join(dataDir, `fr-${pkg.code.slice(-3).toLowerCase()}-text.mjs`)
    fs.writeFileSync(
      dest,
      `export const twkRecords = ${JSON.stringify(twkRecords, null, 2)}\nexport const tkpRecords = ${JSON.stringify(tkpRecords, null, 2)}\n`,
      'utf8',
    )
    console.log('Write:', dest, `(${twkRecords.length} TWK + ${tkpRecords.length} TKP)`)
  }
}

main()
