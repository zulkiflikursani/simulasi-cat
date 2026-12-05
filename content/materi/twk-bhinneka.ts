import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'twk-bhinneka',
  judul: 'Bhinneka Tunggal Ika dan Toleransi',
  kategori: 'TWK',
  subtopik: 'TWK-BHINNEKA',
  ringkasan:
    'Asal semboyan, makna keberagaman Indonesia, sikap toleransi yang diuji, dan ancaman perpecahan yang sering muncul dalam soal.',
  estimasiMenit: 10,
  bagian: [
    {
      judul: '1. Asal dan makna',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Semboyan "Bhinneka Tunggal Ika" berasal dari kitab Sutasoma karya Mpu Tantular pada masa Majapahit. Artinya: berbeda-beda tetapi tetap satu. Semboyan ini menjadi bagian lambang negara Garuda Pancasila, sebagaimana ditegaskan Pasal 36A UUD 1945.',
        },
        {
          tipe: 'tabel',
          kepala: ['Aspek', 'Isi'],
          baris: [
            ['Keberagaman', 'Suku, agama, ras, antargolongan, bahasa, dan budaya'],
            ['Persatuan', 'Kesatuan NKRI di atas perbedaan'],
            ['Toleransi', 'Menghargai perbedaan tanpa harus menyamakan pandangan'],
            ['Gotong royong', 'Kerja sama lintas kelompok untuk kepentingan bersama'],
          ],
        },
      ],
    },
    {
      judul: '2. Sikap yang dinilai benar',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Menghormati cara ibadah orang lain tanpa mengomentari keyakinannya.',
            'Tetap bekerja sama dengan rekan yang berbeda suku atau agama.',
            'Tidak memaksakan pendapat pribadi kepada kelompok.',
            'Menolak ujaran kebencian dan tidak ikut menyebarkannya.',
            'Berpartisipasi dalam kegiatan kampung atau kantor yang lintas latar belakang.',
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Toleransi bukan penyamaan',
          teks:
            'Soal kadang memakai pilihan yang terdengar toleran tetapi mencampuradukkan ajaran agama atau memaksa orang lain mengikuti aturan kelompok tertentu. Toleransi berarti mengakui perbedaan, bukan meleburkannya.',
        },
      ],
    },
    {
      judul: '3. Ancaman perpecahan',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Primordialisme: mengutamakan kelompok asal secara berlebihan.',
            'Etnosentrisme: menilai budaya lain dengan ukuran budaya sendiri.',
            'Sektarian: konflik karena perbedaan aliran atau kepercayaan.',
            'Sukuisme, chauvinisme, dan stereotip negatif terhadap kelompok lain.',
          ],
        },
        {
          tipe: 'contoh',
          soal:
            'Rekan kerja dari daerah lain memasak makanan khasnya di kantor dan sebagian rekan menertawakannya. Sikap Anda...',
          pembahasan:
            'Mengajak rekan menikmati bersama sambil menghentikan candaan yang merendahkan. Jawaban yang hanya "diam" tidak menyelesaikan masalah sosial, sedangkan menegur dengan mempermalukan pelaku juga tidak sejalan dengan nilai persatuan.',
        },
        {
          tipe: 'contoh',
          soal:
            'Anda menerima undangan kerja sama dari komunitas yang berbeda keyakinan dengan Anda. Tindakan Anda...',
          pembahasan:
            'Menerima sepanjang kegiatan tidak melanggar aturan dan tidak memaksa Anda mengikuti ritual tertentu. Kolaborasi lintas keyakinan adalah praktik nyata Bhinneka Tunggal Ika.',
        },
      ],
    },
  ],
  rujukan: [
    'UUD 1945, Pasal 36A tentang lambang negara dan semboyan Bhinneka Tunggal Ika',
    'Kitab Sutasoma karya Mpu Tantular (sumber semboyan)',
    'KepmenPANRB 674/2026, Lampiran I huruf F (materi TWK empat konsensus kebangsaan)',
  ],
}

export default materi
