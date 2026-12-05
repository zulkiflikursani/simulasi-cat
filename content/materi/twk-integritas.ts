import type { Materi } from './tipe'

const materi: Materi = {
  slug: 'twk-integritas',
  judul: 'Integritas dan Pencegahan Korupsi',
  kategori: 'TWK',
  subtopik: 'TWK-INTEGRITAS',
  ringkasan:
    'Nilai dasar ASN menurut UU 20/2023, sembilan nilai anti-korupsi, jenis tindak pidana korupsi, gratifikasi, dan dilema yang sering keluar.',
  estimasiMenit: 13,
  bagian: [
    {
      judul: '1. Nilai dasar ASN (UU 20/2023)',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'UU 5/2014 tentang ASN sudah diganti oleh UU 20/2023 tentang Aparatur Sipil Negara. Pasal 3 ayat (2) UU 20/2023 menetapkan tujuh nilai dasar ASN yang dikenal dengan akronim BerAKHLAK.',
        },
        {
          tipe: 'tabel',
          kepala: ['Nilai dasar', 'Arti ringkas'],
          baris: [
            ['Berorientasi pelayanan', 'Memahami dan memenuhi kebutuhan masyarakat, ramah, cekatan, solutif'],
            ['Akuntabel', 'Bertanggung jawab atas kepercayaan yang diberikan'],
            ['Kompeten', 'Terus belajar dan meningkatkan kemampuan'],
            ['Harmonis', 'Saling peduli dan menghargai perbedaan'],
            ['Loyal', 'Memegang teguh ideologi Pancasila, UUD 1945, dan NKRI'],
            ['Adaptif', 'Cepat menyesuaikan diri dan berinovasi'],
            ['Kolaboratif', 'Membangun kerja sama yang sinergis'],
          ],
        },
        {
          tipe: 'catatan',
          judul: 'Bedakan asas dan nilai dasar',
          teks:
            'Pasal 2 UU 20/2023 mengatur asas penyelenggaraan kebijakan ASN (kepastian hukum, profesionalitas, proporsionalitas, netralitas, akuntabilitas, dan seterusnya). Pasal 3 mengatur nilai dasar yang wajib diimplementasikan setiap pegawai ASN. Soal sering menukar keduanya.',
        },
      ],
    },
    {
      judul: '2. Sembilan nilai anti-korupsi',
      blok: [
        {
          tipe: 'tabel',
          kepala: ['Nilai', 'Penerapan'],
          baris: [
            ['Jujur', 'Melaporkan hasil kerja apa adanya'],
            ['Peduli', 'Ikut mencegah penyimpangan di lingkungan kerja'],
            ['Mandiri', 'Tidak menggantungkan hasil pada jalan pintas'],
            ['Disiplin', 'Menepati prosedur dan tenggat'],
            ['Tanggung jawab', 'Menanggung akibat dari keputusan sendiri'],
            ['Kerja keras', 'Menyelesaikan tugas tanpa mencari celah'],
            ['Sederhana', 'Hidup sesuai kemampuan, tidak bermewah-mewahan'],
            ['Berani', 'Menolak dan melaporkan pelanggaran'],
            ['Adil', 'Memberi layanan tanpa membedakan pihak'],
          ],
        },
      ],
    },
    {
      judul: '3. Jenis tindak pidana korupsi',
      blok: [
        {
          tipe: 'paragraf',
          teks:
            'UU 31/1999 tentang Pemberantasan Tindak Pidana Korupsi sebagaimana diubah dengan UU 20/2001 mengelompokkan tindak pidana korupsi menjadi tujuh kelompok.',
        },
        {
          tipe: 'poin',
          butir: [
            'Penyuapan: memberi atau menerima suap untuk mempengaruhi keputusan.',
            'Penggelapan dalam jabatan: mengambil uang atau barang yang dikuasai karena jabatan.',
            'Pemerasan: memaksa pihak lain memberi sesuatu untuk layanan yang seharusnya tidak dipungut.',
            'Perbuatan curang: memalsukan dokumen atau laporan keuangan.',
            'Benturan kepentingan dalam pengadaan: ikut serta dalam pengadaan barang/jasa di lingkungannya sendiri.',
            'Gratifikasi: pemberian yang diterima dan tidak dilaporkan; wajib dilaporkan ke KPK paling lambat 30 hari kerja sejak diterima (Pasal 12C ayat (2)).',
          ],
        },
        {
          tipe: 'paragraf',
          teks:
            'Lembaga pemberantasan korupsi: KPK (diatur UU 19/2019 sebagai perubahan UU 30/2002), Kejaksaan, dan Kepolisian. KPK berwenang melakukan pencegahan dan penindakan, termasuk menerima laporan gratifikasi.',
        },
      ],
    },
    {
      judul: '4. Dilema yang sering ditanyakan',
      blok: [
        {
          tipe: 'contoh',
          soal:
            'Seorang rekan memberi Anda bingkisan mahal setelah urusannya selesai. Sikap Anda...',
          pembahasan:
            'Menolak dengan sopan dan menjelaskan aturan gratifikasi. Jika pemberian tidak dapat ditolak karena kondisi tertentu, tetap laporkan ke unit pengendalian gratifikasi atau KPK agar tidak menjadi pelanggaran.',
        },
        {
          tipe: 'contoh',
          soal:
            'Atasan meminta Anda mempercepat proses milik kerabatnya tanpa mengikuti antrean. Tindakan Anda...',
          pembahasan:
            'Menjelaskan prosedur dan menolak mendahului antrean, tetapi menawarkan bantuan agar berkas kerabatnya diproses sesuai jalur resmi — bukan melaporkan atasan tanpa mencoba menjelaskan lebih dulu.',
        },
        {
          tipe: 'contoh',
          soal:
            'Anda menemukan data laporan yang sudah diserahkan ternyata keliru. Sikap Anda...',
          pembahasan:
            'Segera melaporkan dan memperbaiki data sebelum menimbulkan kerugian. Integritas menuntut keterbukaan atas kesalahan sendiri, bukan menutupinya karena takut dinilai buruk.',
        },
      ],
    },
  ],
  rujukan: [
    'UU 20/2023 tentang Aparatur Sipil Negara, Pasal 2 dan Pasal 3',
    'UU 31/1999 jo. UU 20/2001 tentang Pemberantasan Tindak Pidana Korupsi, Pasal 12B dan 12C',
    'UU 19/2019 tentang Perubahan Kedua atas UU 30/2002 tentang KPK',
    'KepmenPANRB 674/2026, Lampiran I huruf F (materi TWK integritas)',
  ],
}

export default materi
