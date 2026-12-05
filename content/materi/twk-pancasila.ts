import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'twk-pancasila',
  judul: 'Pancasila: Sejarah Perumusan dan Pengamalan',
  kategori: 'TWK',
  subtopik: 'TWK-PANCASILA',
  ringkasan:
    'Urutan pembentukan BPUPKI, Piagam Jakarta, perubahan sila pertama, dan cara membaca soal pengamalan nilai Pancasila.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Garis waktu perumusan',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Soal TWK tentang Pancasila hampir selalu menanyakan urutan, tokoh, atau tanggal. Kuasai garis waktunya lebih dulu, karena satu tanggal yang tertukar langsung membatalkan pilihan yang tampak paling lengkap.',
        },
        {
          tipe: 'tabel',
          kepala: ['Waktu', 'Peristiwa', 'Poin yang diuji'],
          baris: [
            ['1 Maret 1945', 'Pembentukan BPUPKI diumumkan pemerintah pendudukan Jepang', 'Tanggal pembentukan'],
            ['29 April 1945', 'BPUPKI dilantik; dr. K.R.T. Radjiman Wedyodiningrat sebagai ketua', 'Ketua dan tanggal pelantikan'],
            ['29 Mei 1945', 'Moh. Yamin menyampaikan pandangan pada sidang pertama', 'Pandangan Yamin'],
            ['31 Mei 1945', 'Soepomo menyampaikan pandangan', 'Paham integralistik'],
            ['1 Juni 1945', 'Soekarno menyampaikan usul dasar negara', 'Istilah "Pancasila" pertama'],
            ['22 Juni 1945', 'Panitia Sembilan menyusun Piagam Jakarta', 'Rumusan tertulis pertama'],
            ['7 Agustus 1945', 'BPUPKI dibubarkan dan PPKI dibentuk', 'Pergantian badan'],
            ['18 Agustus 1945', 'PPKI mengesahkan UUD 1945', 'Sila pertama menjadi "Ketuhanan Yang Maha Esa"'],
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Jebakan yang sering muncul',
          teks:
            'Pancasila sebagai istilah lahir 1 Juni 1945, tetapi disahkan sebagai dasar negara bersama UUD 1945 pada 18 Agustus 1945. Soal yang bertanya "kapan disahkan" tidak dijawab 1 Juni.',
        },
        {
          tipe: 'catatan',
          judul: 'Soal yang diperdebatkan sejarawan',
          teks:
            'Pidato Yamin 29 Mei 1945 sering dikutip sebagai usul dasar negara pertama. Sebagian sejarawan menilai rumusan "Peri Kebangsaan" berasal dari draf yang disiapkan untuk Panitia Sembilan, bukan dari pidato itu. Untuk ujian, urutan tanggal yang dipakai tetap 29 Mei (Yamin) → 31 Mei (Soepomo) → 1 Juni (Soekarno).',
        },
      ],
    },
    {
      judul: '2. Makna tiap sila',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Sila 1: kebebasan beribadah, saling menghormati keyakinan, tidak memaksa agama pada orang lain.',
            'Sila 2: menjunjung harkat dan martabat manusia, tidak semena-mena, menjunjung non-diskriminasi.',
            'Sila 3: mendahulukan kepentingan bersama, menjaga persatuan di tengah keberagaman, tidak menghasut.',
            'Sila 4: musyawarah untuk mufakat, menghargai perbedaan pendapat, partisipasi dalam keputusan bersama.',
            'Sila 5: gotong royong, kerja keras, adil dalam pembagian tugas dan hasil, tidak mengambil hak orang lain.',
          ],
        },
        {
          tipe: 'paragraf',
          teks:
            'Pilihan jawaban yang baik hampir selalu konkret dan proporsional. Kalimat dengan kata "selalu", "wajib menolak", atau "memarahi" biasanya bertentangan dengan nilai musyawarah dan tenggang rasa.',
        },
      ],
    },
    {
      judul: '3. Nilai dasar, instrumental, dan praksis',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Tingkat nilai', 'Isi', 'Contoh'],
          baris: [
            ['Dasar', 'Nilai universal yang tidak berubah', 'Ketuhanan, kemanusiaan, persatuan, kerakyatan, keadilan'],
            ['Instrumental', 'Wujud konkret dalam aturan', 'UUD 1945, undang-undang, peraturan daerah'],
            ['Praksis', 'Penerapan dalam kehidupan sehari-hari', 'Musyawarah pemilihan ketua RT, menghormati tetangga beribadah'],
          ],
        },
        {
          tipe: 'contoh',
          soal:
            'Rekan kerja Anda meminta dukungan agar kebijakan tim ditetapkan tanpa rapat. Sikap yang paling sesuai dengan Pancasila adalah...',
          pembahasan:
            'Keputusan bersama menuntut musyawarah (sila 4). Menolak rapat dengan sopan lalu mengajak berdiskusi menjaga kepentingan tim (sila 3) sekaligus menghormati rekan (sila 2). Jawaban yang tepat tidak sekadar "menolak", tetapi menolak sambil menawarkan jalur musyawarah.',
        },
      ],
    },
    {
      judul: '4. Pola pikir saat waktu ujian mepet',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Baca inti soal: yang dicari tokoh, tanggal, atau perilaku?',
            'Eliminasi pilihan yang menyebut tokoh/tanggal keliru lebih dulu, baru bandingkan sisanya.',
            'Untuk soal pengamalan, pilih jawaban paling konstruktif dan tidak menyalahkan orang lain.',
            'Jangan menghabiskan lebih dari 60 detik pada satu soal TWK; tandai dan lanjut.',
          ],
        },
      ],
    },
  ],
  rujukan: [
    'UUD 1945, Pembukaan alinea keempat (rumusan Pancasila)',
    'Risalah Sidang BPUPKI–PPKI, Sekretariat Negara RI',
    'Naskah Sumber Arsip Dasar Negara, BPIP',
    'KepmenPANRB 674/2026, Lampiran I huruf F (materi TWK)',
  ],
}

export default materi
