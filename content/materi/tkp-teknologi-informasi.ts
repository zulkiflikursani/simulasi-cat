import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'tkp-teknologi-informasi',
  judul: 'Adaptasi terhadap Perkembangan TIK dan Keamanan Data',
  kategori: 'TKP',
  subtopik: 'TKP-TIK',
  ringkasan:
    'Menyesuaikan diri dengan perubahan teknologi, menjaga kerahasiaan data sesuai UU PDP, etika bermedia, dan membantu rekan yang belum menguasai aplikasi kerja.',
  estimasiMenit: 12,
  bagian: [
    {
      judul: '1. Indikator yang dinilai',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'Kisi-kisi TKP 2026 menyebut materi ini sebagai "adaptasi terhadap perkembangan teknologi informasi dan komunikasi": menerima dan memanfaatkan TIK secara bijak untuk mempermudah tugas, dengan tetap mematuhi prinsip etis.',
        },
        {
          tipe: 'poin',
          butir: [
            'Memanfaatkan teknologi untuk mempercepat dan mempermudah pekerjaan.',
            'Menjaga kerahasiaan dan keamanan data.',
            'Menghindari penyebaran informasi yang belum terverifikasi.',
            'Menyesuaikan diri saat sistem atau aplikasi kerja berubah.',
            'Membantu rekan yang belum menguasai teknologi yang dipakai.',
          ],
        },
      ],
    },
    {
      judul: '2. Etika dan keamanan data',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Situasi', 'Respons skor tinggi', 'Respons skor rendah'],
          baris: [
            ['Data peserta berisi identitas', 'Akses hanya sesuai kewenangan, simpan di sistem resmi', 'Mengirim lewat pesan pribadi atau menyimpan di perangkat pribadi'],
            ['Menerima tautan tidak dikenal', 'Tidak membuka, memeriksa pengirim, melaporkan', 'Mengklik dan meneruskan ke rekan'],
            ['Sistem kerja baru', 'Mempelajari panduan, berlatih, bertanya pada tim teknis', 'Menolak memakai dan kembali ke cara lama'],
            ['Informasi instansi yang belum resmi', 'Menunggu konfirmasi resmi sebelum menyebar', 'Membagikan ke grup karena penting'],
            ['Rekan kesulitan aplikasi', 'Membantu dengan sabar dan mencatat kendala umum', 'Menyelesaikan bagiannya sendiri'],
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Dasar hukum data pribadi',
          teks:
            'UU 27/2022 tentang Pelindungan Data Pribadi mengatur hak subjek data, kewajiban pengendali data, dan sanksi. Data jabatan adalah amanah, bukan milik pribadi: jika ragu apakah data boleh dibagikan, jawabannya tidak — sampai ada dasar kewenangan yang jelas.',
        },
      ],
    },
    {
      judul: '3. Contoh kasus',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Anda menerima pesan berisi data pribadi peserta dan diminta memprosesnya lewat aplikasi pesan pribadi. Tindakan Anda...',
          pembahasan:
            'Meminta data dikirim melalui kanal resmi dan menjelaskan alasan keamanannya, lalu tetap membantu proses sesuai prosedur. Menerima dan memproses lewat pesan pribadi berisiko kebocoran data.',
        },
        {
          tipe: 'contoh',
          soal:
            'Sistem layanan di kantor Anda diperbarui dan tampilannya berubah total. Sikap Anda...',
          pembahasan:
            'Mempelajari panduan, mencoba fitur pada data uji, dan mencatat pertanyaan untuk tim teknis. Menolak memakai sistem baru menghambat pelayanan.',
        },
        {
          tipe: 'contoh',
          soal:
            'Di grup percakapan kantor tersebar tangkapan layar dokumen internal. Sikap Anda...',
          pembahasan:
            'Tidak meneruskan, mengingatkan bahwa dokumen tersebut terbatas, dan melaporkan kepada pihak berwenang di kantor. Membiarkan berarti ikut memperluas kebocoran.',
        },
      ],
    },
  ],
  rujukan: [
    'KepmenPANRB 674/2026, Lampiran I huruf F (TKP: adaptasi terhadap perkembangan TIK)',
    'UU 27/2022 tentang Pelindungan Data Pribadi',
  ],
}

export default materi
