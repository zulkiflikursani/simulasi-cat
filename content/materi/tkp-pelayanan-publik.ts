import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tkp-pelayanan-publik',
  judul: 'Pelayanan Publik: Membaca Skor Tertinggi',
  kategori: 'TKP',
  subtopik: 'TKP-PELAYANAN',
  ringkasan:
    'Asas pelayanan publik menurut UU 25/2009, aspek yang dinilai pada soal TKP, dan pola jawaban yang mendapat skor 5.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Apa yang sebenarnya diukur',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'TKP tidak menilai benar-salah, melainkan bobot 1 sampai 5. Soal pelayanan publik menguji orientasi pada kebutuhan masyarakat, respons cepat, dan kemampuan menyelesaikan masalah tanpa melepas tanggung jawab.',
        },
        {
          tipe: 'poin',
          butir: [
            'Responsivitas: menanggapi kebutuhan dengan cepat dan tepat sasaran.',
            'Empati: memahami kesulitan pengguna layanan, termasuk yang marah atau panik.',
            'Akuntabilitas: menjelaskan prosedur dan menepati janji.',
            'Inisiatif: mencari solusi dalam batas kewenangan, bukan menunggu perintah.',
            'Kepatuhan prosedur: tidak melanggar aturan demi menyenangkan pihak lain.',
          ],
        },
      ],
    },
    {
      judul: '2. Asas pelayanan publik (UU 25/2009)',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Pasal 4 UU 25/2009 tentang Pelayanan Publik menetapkan asas penyelenggaraan pelayanan publik. Soal TWK/TKP sering memakai istilah asas ini secara langsung.',
        },
        {
          tipe: 'tabel',
          kepala: ['Asas', 'Perilaku skor tinggi', 'Perilaku skor rendah'],
          baris: [
            ['Kepentingan umum', 'Mendahulukan kepentingan masyarakat luas', 'Mengutamakan kepentingan pribadi atau golongan'],
            ['Kepastian hukum', 'Menjelaskan syarat dan alur secara terbuka', 'Menutupi prosedur agar cepat selesai'],
            ['Kesamaan hak', 'Melayani semua sesuai urutan', 'Mendahulukan kenalan'],
            ['Keseimbangan hak dan kewajiban', 'Menuntut kelengkapan berkas sekaligus memenuhi hak pemohon', 'Menolak layanan tanpa alasan jelas'],
            ['Keprofesionalan', 'Tenang dan tetap sopan saat dihadapkan kemarahan', 'Membalas emosi pengunjung'],
            ['Partisipatif', 'Mengajak masyarakat memberi masukan', 'Mengabaikan keluhan'],
            ['Persamaan perlakuan (non-diskriminasi)', 'Melayani tanpa membedakan latar belakang', 'Membeda-bedakan pelayanan'],
            ['Keterbukaan', 'Memberi informasi biaya dan waktu yang jelas', 'Menutupi biaya tambahan'],
            ['Akuntabilitas', 'Mencatat dan menindaklanjuti', 'Membiarkan masalah berulang'],
            ['Fasilitas khusus kelompok rentan', 'Menyediakan jalur prioritas bagi lansia dan disabilitas', 'Menyeragamkan semua antrean'],
            ['Ketepatan waktu', 'Menepati janji penyelesaian', 'Menunda tanpa penjelasan'],
            ['Kecepatan, kemudahan, keterjangkauan', 'Menyederhanakan langkah yang sah', 'Membiarkan antrean menumpuk'],
          ],
        },
      ],
    },
    {
      judul: '3. Pola jawaban skor 5',
      blok: [
        {
          tipe: 'poin',
          butir: [
            'Bertindak langsung pada hal yang masih dalam kewenangan Anda.',
            'Melibatkan pihak berwenang bila masalah melebihi kewenangan, tanpa melepas tanggung jawab.',
            'Menyampaikan informasi yang jelas kepada pengguna layanan, termasuk estimasi waktu.',
            'Mencatat dan menindaklanjuti, bukan sekadar menyelesaikan sekali lalu mengulang masalah.',
            'Menjaga sikap sopan meski pengguna layanan tidak sabar.',
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Hindari pilihan ekstrem',
          teks:
            'Jawaban "menyalahkan rekan", "menunda sampai ada perintah", atau "melanggar prosedur agar cepat" hampir selalu mendapat bobot 1–2, walau terdengar tegas.',
        },
      ],
    },
    {
      judul: '4. Contoh kasus',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Seorang warga datang marah karena berkasnya belum selesai padahal ia sudah menunggu dua jam. Antrean masih panjang. Sikap Anda...',
          pembahasan:
            'Skor 5: menenangkan warga, memeriksa status berkas, menjelaskan penyebab dan estimasi waktu penyelesaian, lalu memastikan berkas diproses sesuai urutan tanpa mendahului yang lain. Skor rendah: menyuruhnya menunggu tanpa penjelasan, atau meminta rekan lain menangani karena Anda tidak bersalah.',
        },
        {
          tipe: 'contoh',
          soal:
            'Sistem layanan daring di kantor Anda mati saat jam sibuk. Banyak pengunjung menunggu. Tindakan Anda...',
          pembahasan:
            'Skor 5: memberi informasi jujur di papan pengumuman, menyiapkan jalur manual sementara yang tetap sah, dan melaporkan gangguan ke tim teknis. Bukan menutup layanan tanpa penjelasan, bukan pula melanjutkan dengan data yang tidak tercatat.',
        },
      ],
    },
  ],
  rujukan: [
    'UU 25/2009 tentang Pelayanan Publik, Pasal 4 (asas)',
    'KepmenPANRB 674/2026, Lampiran I huruf F (TKP: pelayanan publik)',
  ],
}

export default materi
