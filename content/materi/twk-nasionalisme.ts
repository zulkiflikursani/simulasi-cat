import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'twk-nasionalisme',
  judul: 'Nasionalisme dan Wawasan Nusantara',
  kategori: 'TWK',
  subtopik: 'TWK-NASIONALISME',
  ringkasan:
    'Semangat kebangsaan, bedanya dengan chauvinisme, unsur wawasan nusantara, dan cara membaca soal ancaman disintegrasi.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Nasionalisme yang diuji',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Nasionalisme dalam TWK bukan sekadar cinta tanah air, melainkan kesadaran bersama untuk menjaga persatuan di atas kepentingan pribadi dan golongan. Soal biasanya menampilkan konflik kecil lalu meminta sikap yang paling mengutamakan kepentingan bersama.',
        },
        {
          tipe: 'tabel',
          kepala: ['Konsep', 'Ciri', 'Contoh perilaku'],
          baris: [
            ['Nasionalisme', 'Cinta tanah air, menghargai jasa pahlawan, menjaga persatuan', 'Memakai produk dalam negeri, menghormati simbol negara'],
            ['Patriotisme', 'Rela berkorban untuk negara', 'Ikut kerja bakti, menjadi relawan bencana'],
            ['Chauvinisme', 'Merasa bangsa sendiri paling unggul dan merendahkan bangsa lain', 'Menolak bekerja sama dengan warga asing'],
            ['Sukuisme', 'Mengutamakan suku sendiri di atas kepentingan bersama', 'Memilih rekan kerja hanya dari suku yang sama'],
            ['Primordialisme', 'Ikatan berlebihan pada kelompok asal', 'Menolak kebijakan karena berasal dari daerah lain'],
          ],
        },
      ],
    },
    {
      judul: '2. Wawasan nusantara',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Hakikat: cara pandang bangsa Indonesia tentang diri dan lingkungannya berdasarkan Pancasila dan UUD 1945.',
            'Wadah: negara kesatuan yang berbentuk kepulauan dengan laut sebagai pemersatu.',
            'Isi: aspirasi bangsa untuk mewujudkan cita-cita nasional dan kepentingan nasional.',
            'Tata laku: tindakan nyata dalam kehidupan bermasyarakat, berbangsa, dan bernegara.',
            'Asas: kepentingan bersama, keadilan, kejujuran, solidaritas, kerja sama, dan kesetaraan.',
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Bedakan dengan geopolitik',
          teks:
            'Geopolitik adalah ilmu tentang pengaruh letak geografis terhadap kebijakan negara; wawasan nusantara adalah pandangan bangsa Indonesia yang menjadi pedoman bersikap. Soal sering menukar keduanya.',
        },
      ],
    },
    {
      judul: '3. Ancaman yang sering muncul di soal',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Jenis ancaman', 'Bentuk', 'Contoh'],
          baris: [
            ['Militer', 'Agresi, infiltrasi, spionase, sabotase', 'Penyusupan pihak asing ke wilayah'],
            ['Non-militer ideologi', 'Penyebaran paham bertentangan dengan Pancasila', 'Radikalisme, separatisme'],
            ['Non-militer ekonomi', 'Ketergantungan impor, kesenjangan', 'Kelangkaan bahan pokok'],
            ['Non-militer sosial budaya', 'Pudarnya gotong royong, individualisme', 'Konflik antarkelompok'],
            ['Non-militer teknologi', 'Serangan siber, hoaks', 'Pencurian data, ujaran kebencian'],
          ],
        },
        {
          tipe: 'contoh',
          soal:
            'Rekan kerja Anda menolak bergabung dalam tim lintas daerah karena menganggap daerahnya lebih baik. Sikap yang mencerminkan nasionalisme adalah...',
          pembahasan:
            'Menjelaskan bahwa hasil kerja akan lebih baik jika kemampuan tiap daerah digabungkan, lalu tetap membuka ruang bagi rekan tersebut untuk berkontribusi. Menolak bekerja sama atau melaporkannya tanpa komunikasi bukan cerminan semangat kebangsaan.',
        },
      ],
    },
  ],
}

export default materi
