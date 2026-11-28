"""Skenario TKP — Pelayanan publik."""

TKP_PELAYANAN = [
    {
        "stem": "Warga datang ke loket {layanan} di {satuan} menjelang jam tutup. Petugas menyatakan sistem sudah ditutup dan meminta warga datang besok, padahal warga datang dari jauh. Tindakan paling tepat adalah ...",
        "options": [
            "Menjelaskan batas waktu sistem, memberikan prioritas antrean pada jam layanan berikutnya, dan mencatat kontak warga",
            "Menerima berkas secara paksa tanpa memeriksa kelengkapan",
            "Mengalihkan warga ke petugas lain tanpa menjelaskan alasan",
            "Meminta warga datang besok tanpa prioritas atau kontak lanjutan",
            "Menerima berkas dengan meminta biaya tambahan untuk layanan cepat",
        ],
        "scores": [5, 1, 2, 3, 1],
        "rationales": [
            "Skor 5: jujur soal batas sistem, memberi solusi konkret, dan mendokumentasikan.",
            "Skor 1: melanggar prosedur dan berpotensi pungli.",
            "Skor 2: menghindari tanggung jawab dan memberatkan warga.",
            "Skor 3: jujur, tetapi tidak memberi solusi yang cukup.",
            "Skor 1: memungut biaya tidak resmi.",
        ],
        "explanation": "Pelayanan yang baik menggabungkan kejujuran prosedural dengan solusi nyata bagi warga, disertai pencatatan agar janji layanan dapat ditindaklanjuti.",
    },
    {
        "stem": "Berkas {layanan} yang diajukan warga di {satuan} tidak lengkap, sementara warga tersebut buta huruf dan tidak memahami persyaratan tertulis. Tindakan paling tepat adalah ...",
        "options": [
            "Menjelaskan persyaratan dengan bahasa sederhana, membantu pengisian formulir, dan memberi tenggat yang wajar",
            "Menolak berkas karena persyaratan sudah tertulis di papan informasi",
            "Menerima berkas tanpa dokumen agar warga tidak kecewa",
            "Meminta warga pulang dan kembali setelah ada yang mendampingi",
            "Mengalihkan warga ke petugas lain tanpa penjelasan",
        ],
        "scores": [5, 2, 1, 3, 2],
        "rationales": [
            "Skor 5: membantu mengatasi hambatan tanpa melanggar persyaratan.",
            "Skor 2: formalitas tanpa empati, warga tetap tidak terlayani.",
            "Skor 1: melanggar prosedur dan menimbulkan risiko hukum.",
            "Skor 3: menunda tanpa solusi, warga tetap kesulitan.",
            "Skor 2: mengalihkan tanpa penjelasan.",
        ],
        "explanation": "Pelayanan inklusif mempertemukan prosedur dengan kondisi warga: bantuan pengisian dan penjelasan sederhana, bukan penolakan formalistik atau pelanggaran persyaratan.",
    },
    {
        "stem": "Sistem antrean {layanan} di {satuan} mengalami gangguan. Warga menumpuk dan mulai marah. Tindakan paling tepat adalah ...",
        "options": [
            "Mengumumkan gangguan dan estimasi perbaikan, mengatur antrean manual, serta mencatat warga yang perlu didahulukan",
            "Menutup loket sampai sistem pulih tanpa penjelasan",
            "Melayani warga yang paling banyak mengeluh lebih dahulu",
            "Meminta warga pulang dan memantau informasi di media sosial",
            "Melayani tanpa antrean agar cepat selesai",
        ],
        "scores": [5, 2, 1, 3, 1],
        "rationales": [
            "Skor 5: informasi jelas, antrean tetap adil, dan ada pencatatan.",
            "Skor 2: menghentikan layanan tanpa informasi memicu masalah baru.",
            "Skor 1: melanggar keadilan antrean.",
            "Skor 3: informasi saja tanpa penanganan antrean.",
            "Skor 1: melayani tanpa antrean menimbulkan kekacauan.",
        ],
        "explanation": "Gangguan teknis dikelola dengan komunikasi dan pengaturan antrean yang adil; melayani berdasarkan siapa yang paling keras mengeluh menciptakan ketidakadilan.",
    },
    {
        "stem": "Seorang warga meminta percepatan {layanan} karena alasan keluarga mendesak, sementara antrean warga lain sudah panjang dan tidak ada ketentuan prioritas. Tindakan paling tepat adalah ...",
        "options": [
            "Menjelaskan ketentuan yang ada, memeriksa kemungkinan jalur prioritas resmi, dan mencatat permintaan bila tidak memenuhi syarat",
            "Mempercepat karena kasihan tanpa dasar ketentuan",
            "Menolak tanpa mendengarkan alasan warga",
            "Mempercepat dengan imbalan sukarela dari warga",
            "Menyarankan warga meminta bantuan orang lain yang dikenal petugas",
        ],
        "scores": [5, 2, 1, 1, 2],
        "rationales": [
            "Skor 5: empati disertai prosedur dan penelusuran jalur resmi.",
            "Skor 2: melanggar keadilan antrean meskipun niatnya baik.",
            "Skor 1: menolak tanpa memberi informasi yang berguna.",
            "Skor 1: menerima imbalan dan melanggar integritas.",
            "Skor 2: menciptakan jalur khusus tanpa dasar.",
        ],
        "explanation": "Percepatan layanan hanya boleh melalui jalur prioritas yang diatur. Empati diwujudkan dengan menjelaskan pilihan resmi, bukan dengan melompati antrean atau memungut imbalan.",
    },
    {
        "stem": "Setelah layanan {layanan} di {satuan} selesai, warga mengeluh bahwa dokumen yang diterima salah nama. Petugas yang menangani sudah pulang. Tindakan paling tepat adalah ...",
        "options": [
            "Mencatat keluhan, memverifikasi data, memproses perbaikan melalui prosedur, dan memberi tahu warga jadwal penyelesaian",
            "Menyalahkan petugas lain di depan warga",
            "Meminta warga mengurus sendiri ke bagian lain",
            "Memperbaiki data langsung pada sistem tanpa pencatatan",
            "Meminta warga menunggu sampai petugas tersebut masuk kerja tanpa kejelasan",
        ],
        "scores": [5, 1, 2, 3, 2],
        "rationales": [
            "Skor 5: keluhan ditangani tuntas, terdokumentasi, dan ada kepastian waktu.",
            "Skor 1: menyalahkan rekan tanpa menyelesaikan masalah.",
            "Skor 2: melempar tanggung jawab kepada warga.",
            "Skor 3: memperbaiki data tanpa jejak audit.",
            "Skor 2: menunda tanpa kepastian.",
        ],
        "explanation": "Keluhan yang sah diselesaikan dengan verifikasi, perbaikan terdokumentasi, dan kepastian waktu. Mengubah data tanpa pencatatan menghilangkan jejak audit.",
    },
]
