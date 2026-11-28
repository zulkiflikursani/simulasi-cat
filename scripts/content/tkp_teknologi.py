"""Skenario TKP — Teknologi dan informasi."""

TKP_TEKNOLOGI = [
    {
        "stem": "Aplikasi {layanan} di {satuan} mengalami gangguan dan sebagian data permohonan warga tidak tersimpan. Warga menuntut kepastian. Tindakan paling tepat adalah ...",
        "options": [
            "Menginformasikan gangguan, memulihkan data dari cadangan, mencatat permohonan yang hilang, dan memberi kepastian waktu penyelesaian",
            "Meminta seluruh warga mengajukan ulang tanpa penjelasan",
            "Menutup layanan tanpa informasi sampai gangguan selesai",
            "Mengisi data yang hilang dengan perkiraan agar sistem terlihat lengkap",
            "Menyalahkan penyedia aplikasi di depan warga",
        ],
        "scores": [5, 2, 2, 1, 1],
        "rationales": [
            "Skor 5: transparan, memulihkan, mendata ulang, dan memberi kepastian.",
            "Skor 2: membebani warga tanpa penjelasan.",
            "Skor 2: menutup layanan tanpa komunikasi.",
            "Skor 1: mengisi data dengan perkiraan merusak integritas data.",
            "Skor 1: menyalahkan pihak lain tanpa solusi.",
        ],
        "explanation": "Insiden sistem ditangani dengan komunikasi, pemulihan data, pencatatan permohonan terdampak, dan kepastian waktu.",
    },
    {
        "stem": "Anda menerima surel berisi tautan untuk memperbarui kata sandi akun {layanan} di {satuan}. Pengirim tampak seperti instansi resmi, tetapi alamat pengirimnya tidak biasa. Tindakan paling tepat adalah ...",
        "options": [
            "Tidak mengklik tautan, memverifikasi melalui kanal resmi, dan melaporkan surel tersebut ke tim keamanan informasi",
            "Mengklik tautan karena tampilannya meyakinkan",
            "Meneruskan surel ke rekan agar mereka memeriksa",
            "Membalas surel untuk memastikan keasliannya",
            "Mengabaikan tanpa melaporkan",
        ],
        "scores": [5, 1, 1, 2, 3],
        "rationales": [
            "Skor 5: verifikasi kanal resmi dan pelaporan ke tim keamanan.",
            "Skor 1: mengklik tautan berisiko phishing.",
            "Skor 1: meneruskan memperluas risiko.",
            "Skor 2: membalas mengonfirmasi alamat aktif.",
            "Skor 3: aman, tetapi tidak berkontribusi pada perlindungan organisasi.",
        ],
        "explanation": "Phishing diatasi dengan tidak mengklik, verifikasi melalui kanal resmi, dan pelaporan agar organisasi dapat memblokir ancaman serupa.",
    },
    {
        "stem": "Untuk mempercepat pekerjaan {layanan} di {satuan}, seorang rekan mengusulkan memakai aplikasi percakapan pribadi untuk mengirim dokumen warga. Tindakan paling tepat adalah ...",
        "options": [
            "Menolak penggunaan kanal pribadi, menjelaskan risiko kebocoran data, dan mengusulkan kanal resmi yang disetujui organisasi",
            "Mengikuti usulan karena lebih cepat",
            "Menggunakan kanal pribadi hanya untuk dokumen yang dianggap tidak penting",
            "Menggunakan kanal pribadi tetapi menghapus pesan setelahnya",
            "Membiarkan rekan memakainya tanpa memberi masukan",
        ],
        "scores": [5, 1, 2, 2, 3],
        "rationales": [
            "Skor 5: menolak risiko, menjelaskan alasan, dan menawarkan alternatif resmi.",
            "Skor 1: memakai kanal tidak aman untuk data warga.",
            "Skor 2: penilaian subjektif atas kerahasiaan data.",
            "Skor 2: menghapus pesan tidak menghilangkan risiko kebocoran.",
            "Skor 3: tidak terlibat, tetapi risiko tetap berjalan.",
        ],
        "explanation": "Data warga hanya diproses melalui kanal yang disetujui organisasi; alternatif resmi harus ditawarkan agar percepatan kerja tidak mengorbankan keamanan.",
    },
    {
        "stem": "Sistem informasi {layanan} di {satuan} menampilkan data warga yang seharusnya tidak dapat diakses petugas di luar kewenangannya. Tindakan paling tepat adalah ...",
        "options": [
            "Melaporkan kelemahan akses kepada pengelola sistem, membatasi penggunaan data tersebut, dan tidak menyebarkannya",
            "Memanfaatkan akses untuk mempercepat pekerjaan sendiri",
            "Membagikan temuan ke grup percakapan internal",
            "Mengabaikan karena bukan bagian tugas Anda",
            "Menunggu ada pihak lain yang melaporkan",
        ],
        "scores": [5, 1, 2, 3, 2],
        "rationales": [
            "Skor 5: melaporkan, membatasi, dan tidak menyebarkan.",
            "Skor 1: menyalahgunakan akses data pribadi.",
            "Skor 2: menyebarkan temuan berisiko memperluas akses.",
            "Skor 3: aman, tetapi tidak berkontribusi pada perbaikan.",
            "Skor 2: menunda perbaikan yang mendesak.",
        ],
        "explanation": "Kelemahan kontrol akses wajib dilaporkan dan tidak dieksploitasi, agar data pribadi warga tetap terlindungi.",
    },
    {
        "stem": "Atasan meminta data {layanan} di {satuan} segera, sementara laporan otomatis sistem belum selesai. Anda menemukan angka sementara yang belum tervalidasi. Tindakan paling tepat adalah ...",
        "options": [
            "Menyampaikan data sementara dengan label jelas, menyebutkan batas validitasnya, dan mengirim versi final setelah tervalidasi",
            "Mengirim angka sementara sebagai data final agar cepat",
            "Menunda pengiriman sampai laporan otomatis selesai tanpa memberi tahu atasan",
            "Mengirim angka sementara tanpa keterangan",
            "Mengubah angka agar sesuai perkiraan atasan",
        ],
        "scores": [5, 1, 3, 2, 1],
        "rationales": [
            "Skor 5: transparan soal status data dan ada tindak lanjut final.",
            "Skor 1: menyajikan data belum valid sebagai final.",
            "Skor 3: menunda tanpa informasi menghambat keputusan.",
            "Skor 2: data tanpa konteks berisiko disalahgunakan.",
            "Skor 1: memanipulasi angka.",
        ],
        "explanation": "Transparansi status data mencegah keputusan keliru: sebutkan batas validitas dan kirim versi final setelah tervalidasi.",
    },
]
