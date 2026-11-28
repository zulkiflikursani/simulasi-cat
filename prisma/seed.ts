// Seed data awal untuk testing CAT CPNS
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const hash = (s: string) => {
  // content_hash stabil
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0
  }
  return String(h)
}

const seedQuestions = [
  // TWK — Tes Wawasan Kebangsaan
  {
    external_id: 'TWK-UUD-0001',
    category: 'TWK',
    subtopic_code: 'TWK-UUD',
    question_type: 'SINGLE_CHOICE',
    stem: 'Dalam konteks penyelenggaraan negara Indonesia, lembaga negara yang berwenang membentuk undang-undang bersama Presiden adalah...',
    options: [
      { label: 'A', text: 'DPRD', correct: false },
      { label: 'B', text: 'DPR', correct: true },
      { label: 'C', text: 'MA', correct: false },
      { label: 'D', text: 'MK', correct: false },
      { label: 'E', text: 'KY', correct: false },
    ],
    explanation: 'Pasal 20 ayat (1) UUD 1945: Presiden berhak mengajukan RUU; setiap RUU dibahas oleh DPR dan Presiden untuk mencapai persetujuan bersama.',
  },
  {
    external_id: 'TWK-KEBANGSAAN-0001',
    category: 'TWK',
    subtopic_code: 'TWK-KEBANGSAAN',
    question_type: 'SINGLE_CHOICE',
    stem: 'Sikap yang mencerminkan nilai-nilai Pancasila dalam kehidupan berbangsa adalah...',
    options: [
      { label: 'A', text: 'Mementingkan kelompok di atas kepentingan bangsa', correct: false },
      { label: 'B', text: 'Menjunjung tinggi musyawarah mufakat', correct: true },
      { label: 'C', text: 'Mengutamakan kepentingan pribadi', correct: false },
      { label: 'D', text: 'Menghargai pendapat orang lain tanpa dasar', correct: false },
      { label: 'E', text: 'Mengabaikan perbedaan yang ada', correct: false },
    ],
    explanation: 'Musyawarah mufakat sesuai sila ke-4, mencerminkan semangat kebangsaan Pancasila.',
  },
  {
    external_id: 'TWK-PEMERINTAHAN-0001',
    category: 'TWK',
    subtopic_code: 'TWK-PEMERINTAHAN',
    question_type: 'SINGLE_CHOICE',
    stem: 'Asas pemerintahan yang baik (good governance) yang menekankan keterbukaan dan akuntabilitas adalah...',
    options: [
      { label: 'A', text: 'Asas legalitas', correct: false },
      { label: 'B', text: 'Asas transparansi', correct: true },
      { label: 'C', text: 'Asas efisiensi', correct: false },
      { label: 'D', text: 'Asas hierarki', correct: false },
      { label: 'E', text: 'Asas subsidiaritas', correct: false },
    ],
    explanation: 'Transparansi dan akuntabilitas adalah inti dari prinsip good governance.',
  },
  // TIU — Tes Intelektual Umum
  {
    external_id: 'TIU-ARITMATIKA-0001',
    category: 'TIU',
    subtopic_code: 'TIU-ARITMATIKA',
    question_type: 'SINGLE_CHOICE',
    stem: 'Jika 3x + 7 = 22, maka nilai 5x - 3 adalah...',
    options: [
      { label: 'A', text: '20', correct: false },
      { label: 'B', text: '22', correct: true },
      { label: 'C', text: '25', correct: false },
      { label: 'D', text: '27', correct: false },
      { label: 'E', text: '30', correct: false },
    ],
    explanation: '3x = 15, x = 5. Maka 5x - 3 = 25 - 3 = 22.',
  },
  {
    external_id: 'TIU-ANALOGI-0001',
    category: 'TIU',
    subtopic_code: 'TIU-ANALOGI',
    question_type: 'SINGLE_CHOICE',
    stem: 'Buku : Pengetahuan = Kunci : ...',
    options: [
      { label: 'A', text: 'Gembok', correct: false },
      { label: 'B', text: 'Bukaan', correct: true },
      { label: 'C', text: 'Kunciing', correct: false },
      { label: 'D', text: 'Logam', correct: false },
      { label: 'E', text: 'Hilang', correct: false },
    ],
    explanation: 'Buku merupakan sumber pengetahuan; kunci merupakan alat pembuka. Hubungan fungsional.',
  },
  {
    external_id: 'TIU-NOMOR-0001',
    category: 'TIU',
    subtopic_code: 'TIU-NOMOR',
    question_type: 'SINGLE_CHOICE',
    stem: '2, 5, 10, 17, 26, ... Bilangan berikutnya dalam pola tersebut adalah...',
    options: [
      { label: 'A', text: '32', correct: false },
      { label: 'B', text: '35', correct: true },
      { label: 'C', text: '37', correct: false },
      { label: 'D', text: '40', correct: false },
      { label: 'E', text: '42', correct: false },
    ],
    explanation: 'Selisih bertambah 3 tiap langkah: +3, +5, +7, +9, +11. Maka 26 + 11 = 37. (Pola n² + 1)',
  },
  // TKP — Tes Karakter Pribadi
  {
    external_id: 'TKP-INTEGRITAS-0001',
    category: 'TKP',
    subtopic_code: 'TKP-INTEGRITAS',
    question_type: 'TKP',
    stem: 'Saat melakukan audit, Anda menemukan bukti adanya kecurangan pada sistem keuangan di instansi. Tindakan yang paling tepat adalah...',
    options: [
      { label: 'A', text: 'Mengabaikan karena bukan bagian dari tugas Anda', ttp: 1 },
      { label: 'B', text: 'Membicarakan masalah tersebut dengan rekan kerja', ttp: 2 },
      { label: 'C', text: 'Melaporkan temuan secara langsung kepada pimpinan', ttp: 5 },
      { label: 'D', text: 'Menyimpan bukti untuk ditagih kemudian', ttp: 1 },
      { label: 'E', text: 'Mengadu ke media massa', ttp: 3 },
    ],
    explanation: 'Integritas menuntut pelaporan langsung dan bertanggung jawab kepada atasan.',
  },
  {
    external_id: 'TKP-PROFESIONALISME-0001',
    category: 'TKP',
    subtopic_code: 'TKP-PROFESIONALISME',
    question_type: 'TKP',
    stem: 'Anda diberi tenggat waktu yang sangat ketat untuk menyelesaikan laporan penting. Yang akan Anda lakukan adalah...',
    options: [
      { label: 'A', text: 'Mengerjakan seadanya agar selesai tepat waktu', ttp: 2 },
      { label: 'B', text: 'Meminta perpanjangan waktu tanpa penjelasan', ttp: 1 },
      { label: 'C', text: 'Membagi prioritas pekerjaan dan bekerja terukur', ttp: 5 },
      { label: 'D', text: 'Mengalihkan tugas kepada rekan lain', ttp: 2 },
      { label: 'E', text: 'Menunda hingga akhir', ttp: 1 },
    ],
    explanation: 'Profesionalisme ditunjukkan dengan manajemen prioritas dan tanggung jawab.',
  },
  {
    external_id: 'TKP-ETIKA-0001',
    category: 'TKP',
    subtopic_code: 'TKP-ETIKA',
    question_type: 'TKP',
    stem: 'Seorang rekan kerja selalu datang terlambat sehingga memperlambat tim. Sikap Anda adalah...',
    options: [
      { label: 'A', text: 'Mengabaikan karena urusan pribadi rekan', ttp: 1 },
      { label: 'B', text: 'Menegur secara sopan dan menawarkan bantuan', ttp: 5 },
      { label: 'C', text: 'Melaporkan langsung kepada atasan', ttp: 3 },
      { label: 'D', text: 'Menggandangkan pekerjaan tim', ttp: 1 },
      { label: 'E', text: 'Menyerobot tugasnya', ttp: 1 },
    ],
    explanation: 'Etika profesi menuntut teguran santun dan dukungan tim.',
  },
  {
    external_id: 'TIU-PENALARAN-0001',
    category: 'TIU',
    subtopic_code: 'TIU-PENALARAN',
    question_type: 'SINGLE_CHOICE',
    stem: 'Semua PNS wajib disiplin. Budi adalah PNS. Maka...',
    options: [
      { label: 'A', text: 'Budi tidak wajib disiplin', correct: false },
      { label: 'B', text: 'Budi wajib disiplin', correct: true },
      { label: 'C', text: 'Budi bukan PNS', correct: false },
      { label: 'D', text: 'Disiplin tidak berlaku untuk PNS', correct: false },
      { label: 'E', text: 'Budi hanya disiplin saat diawasi', correct: false },
    ],
    explanation: 'Silogisme: premis mayor + minor = kesimpulan valid bahwa Budi wajib disiplin.',
  },
]

async function main() {
  // 1) Buat paket aktif
  let pkg = await prisma.package.findUnique({ where: { code: 'HOTS-050-T01' } })
  if (!pkg) {
    pkg = await prisma.package.create({
      data: {
        code: 'HOTS-050-T01',
        title: 'CAT CPNS Paket 050 (TIU/TWK/TKP)',
        status: 'ACTIVE',
        duration_seconds: 4500,
        question_count: seedQuestions.length,
        scoring_config: {
          single_choice: { correct: 5, wrong: 0 },
          tkp: { mode: 'weight', max: 5 },
        },
      },
    })
    console.log('Package created:', pkg.id)
  }

  // 2) Buat soal + version + options
  for (const q of seedQuestions) {
    let question = await prisma.question.findUnique({ where: { external_id: q.external_id } })
    if (!question) {
      question = await prisma.question.create({
        data: {
          external_id: q.external_id,
          category: q.category,
          subtopic_code: q.subtopic_code,
          question_type: q.question_type,
          status: 'ACTIVE',
        },
      })
      console.log('Question created:', q.external_id)
    }

    const version = await prisma.questionVersion.create({
      data: {
        question_id: question.id,
        version: 1,
        stem: q.stem,
        explanation: q.explanation,
        content_hash: hash(q.stem + JSON.stringify(q.options)),
      },
    })

    for (let i = 0; i < q.options.length; i++) {
      const opt = q.options[i]
      await prisma.questionOption.create({
        data: {
          question_version_id: version.id,
          label: opt.label,
          text: opt.text,
          is_correct: (opt as any).correct ?? false,
          score: ('ttp' in opt) ? (opt as any).ttp : null,
          order_index: i,
        },
      })
    }

    // Set current version
    await prisma.question.update({
      where: { id: question.id },
      data: { current_version_id: version.id },
    })

    // Link ke paket (hindari duplikat)
    const existing = await prisma.packageQuestion.findFirst({
      where: { package_id: pkg.id, question_version_id: version.id },
    })
    if (!existing) {
      const count = await prisma.packageQuestion.count({ where: { package_id: pkg.id } })
      await prisma.packageQuestion.create({
        data: {
          package_id: pkg.id,
          package_version_id: String(pkg.version),
          question_version_id: version.id,
          position: count + 1,
        },
      })
    }
    console.log('Seeded:', q.external_id)
  }

  console.log('Seeding complete.')
  await prisma.$disconnect()
}

main().catch(async (e) => {
  console.error(e)
  await prisma.$disconnect()
  process.exit(1)
})
