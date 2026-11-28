"""Skenario TKP — Etos kerja dan adaptasi."""

TKP_ETOS = [
    {
        "stem": "Anda menerima tenggat ketat untuk laporan {layanan} di {satuan}, sementara dua pekerjaan lain juga mendesak. Atasan tidak dapat dihubungi untuk meminta prioritas. Tindakan paling tepat adalah ...",
        "options": [
            "Menyusun prioritas berdasarkan dampak dan tenggat, mendokumentasikan asumsi, lalu mengomunikasikan risiko kepada pihak terkait",
            "Mengerjakan semuanya sekaligus agar tidak ada yang terlambat",
            "Memilih pekerjaan yang paling mudah diselesaikan lebih dahulu",
            "Menunda laporan dan menunggu atasan memberi arahan",
            "Meminta rekan mengerjakan salah satu tugas tanpa menjelaskan dampaknya",
        ],
        "scores": [5, 2, 2, 1, 3],
        "rationales": [
            "Skor 5: prioritas berbasis dampak, transparan, dan risiko dikomunikasikan.",
            "Skor 2: mengerjakan semua sekaligus menurunkan mutu.",
            "Skor 2: prioritas berdasarkan kemudahan, bukan dampak.",
            "Skor 1: menunda tanpa rencana.",
            "Skor 3: delegasi tanpa kejelasan dampak dan tanggung jawab.",
        ],
        "explanation": "Etos kerja ditunjukkan melalui prioritas berbasis dampak, dokumentasi asumsi, dan komunikasi risiko, bukan menumpuk pekerjaan atau menunda.",
    },
    {
        "stem": "Kantor Anda di {satuan} menerapkan sistem {layanan} baru. Sebagian besar rekan menolak karena terbiasa dengan cara lama. Tindakan paling tepat adalah ...",
        "options": [
            "Mempelajari sistem lebih dahulu, mencoba pada pekerjaan nyata, dan membagikan pengalaman serta kendala kepada tim",
            "Menolak sistem baru sampai ada perintah tertulis",
            "Mengikuti rekan lain agar tidak dianggap berbeda",
            "Menggunakan sistem baru hanya saat diawasi atasan",
            "Mengeluhkan sistem di forum publik tanpa mempelajarinya",
        ],
        "scores": [5, 2, 1, 2, 1],
        "rationales": [
            "Skor 5: belajar, menguji, dan berbagi pengalaman untuk mempercepat adaptasi.",
            "Skor 2: menunggu perintah tanpa inisiatif.",
            "Skor 1: konformitas yang menghambat perubahan.",
            "Skor 2: kepatuhan semu.",
            "Skor 1: keluhan tanpa dasar pemahaman.",
        ],
        "explanation": "Adaptasi dibangun dengan mempelajari perubahan, mengujinya, dan membagikan pengalaman agar tim ikut bergerak.",
    },
    {
        "stem": "Anda menemukan kesalahan pada pekerjaan {layanan} yang Anda selesaikan minggu lalu di {satuan}. Belum ada yang menyadarinya dan memperbaikinya memerlukan waktu tambahan. Tindakan paling tepat adalah ...",
        "options": [
            "Melaporkan kesalahan, memperbaiki sesuai prosedur, dan mencatat penyebabnya agar tidak terulang",
            "Membiarkan karena belum ada yang menyadari",
            "Memperbaiki diam-diam tanpa melaporkan",
            "Menunggu ada yang menemukan lalu baru mengakui",
            "Menyalahkan data masukan dari unit lain",
        ],
        "scores": [5, 1, 3, 2, 1],
        "rationales": [
            "Skor 5: jujur, memperbaiki, dan melakukan perbaikan proses.",
            "Skor 1: membiarkan kesalahan yang berdampak.",
            "Skor 3: memperbaiki tetapi tanpa pelaporan dan pembelajaran.",
            "Skor 2: menunggu ketahuan.",
            "Skor 1: melempar kesalahan tanpa dasar.",
        ],
        "explanation": "Etos kerja menuntut kejujuran atas kesalahan sendiri, perbaikan sesuai prosedur, dan pembelajaran agar tidak berulang.",
    },
    {
        "stem": "Beban kerja di {satuan} meningkat tajam karena lonjakan permohonan {layanan}. Anda mulai merasa kelelahan dan mutu pekerjaan menurun. Tindakan paling tepat adalah ...",
        "options": [
            "Mengomunikasikan kapasitas dan mutu pekerjaan kepada atasan disertai usulan prioritas serta pembagian beban",
            "Bekerja lembur tanpa batas sampai semua selesai",
            "Menurunkan standar pemeriksaan agar cepat selesai",
            "Mengambil cuti mendadak tanpa memberi informasi pekerjaan",
            "Membiarkan antrean menumpuk tanpa memberi tahu atasan",
        ],
        "scores": [5, 3, 1, 2, 2],
        "rationales": [
            "Skor 5: mengelola kapasitas secara terbuka dan mengusulkan solusi.",
            "Skor 3: dedikasi tinggi, tetapi berisiko pada kesehatan dan mutu.",
            "Skor 1: menurunkan standar pemeriksaan.",
            "Skor 2: cuti mendadak tanpa serah terima.",
            "Skor 2: membiarkan masalah tanpa komunikasi.",
        ],
        "explanation": "Beban berlebih dikelola dengan komunikasi kapasitas dan usulan prioritas, bukan menurunkan standar atau bekerja tanpa batas.",
    },
    {
        "stem": "Anda diminta mempelajari bidang baru untuk mendukung program {layanan} di {satuan}, sementara pengalaman Anda terbatas. Tindakan paling tepat adalah ...",
        "options": [
            "Menyusun rencana belajar singkat, mencari pendamping berpengalaman, dan meminta umpan balik atas hasil kerja",
            "Menolak tugas karena bukan bidang Anda",
            "Mengerjakan sebisanya tanpa meminta bantuan",
            "Menunggu pelatihan resmi tanpa memulai pembelajaran",
            "Menyerahkan seluruh tugas kepada rekan yang berpengalaman",
        ],
        "scores": [5, 1, 2, 2, 3],
        "rationales": [
            "Skor 5: pembelajaran terarah, pendampingan, dan umpan balik.",
            "Skor 1: menolak pengembangan kapasitas.",
            "Skor 2: bekerja tanpa dukungan berisiko pada mutu.",
            "Skor 2: menunggu tanpa inisiatif.",
            "Skor 3: menyelesaikan pekerjaan, tetapi tidak mengembangkan kapasitas.",
        ],
        "explanation": "Etos belajar tampak pada rencana pembelajaran, pendampingan, dan umpan balik, bukan penolakan atau pelepasan tanggung jawab.",
    },
]
