"""Skenario TKP — Kerja sama dan kepemimpinan."""

TKP_KERJASAMA = [
    {
        "stem": "Dua anggota tim di {satuan} berselisih soal pembagian tugas pada program {layanan}. Keduanya menolak bekerja sama sehingga target tertunda. Sebagai ketua tim, tindakan paling tepat adalah ...",
        "options": [
            "Mempertemukan keduanya, menegaskan tujuan bersama, dan menyusun pembagian tugas tertulis yang disepakati",
            "Mengambil alih seluruh pekerjaan agar cepat selesai",
            "Melaporkan keduanya ke atasan tanpa upaya penyelesaian",
            "Membiarkan karena perselisihan adalah urusan pribadi",
            "Memindahkan salah satu anggota tanpa membahas masalahnya",
        ],
        "scores": [5, 2, 3, 1, 4],
        "rationales": [
            "Skor 5: menyelesaikan akar konflik dan mengunci kesepakatan tertulis.",
            "Skor 2: mengambil alih tugas tidak membangun kapasitas tim.",
            "Skor 3: eskalasi tanpa upaya penyelesaian internal.",
            "Skor 1: membiarkan konflik merusak target.",
            "Skor 4: mengurangi gejala, tetapi tidak menyelesaikan penyebab.",
        ],
        "explanation": "Konflik tim diselesaikan dengan mediasi, penegasan tujuan bersama, dan kesepakatan kerja yang jelas dan dapat dipantau.",
    },
    {
        "stem": "Anda memimpin tim lintas unit untuk program {layanan} di {satuan}. Unit lain merasa tugasnya ditentukan tanpa dilibatkan. Tindakan paling tepat adalah ...",
        "options": [
            "Membuka ruang masukan, menjelaskan batas kewenangan, dan menyepakati peran serta tenggat bersama",
            "Menegaskan bahwa keputusan sudah final agar tidak ada perdebatan",
            "Mengurangi tugas unit tersebut tanpa membahasnya",
            "Melaporkan unit tersebut ke pimpinan karena tidak kooperatif",
            "Melanjutkan program hanya dengan unit yang mendukung",
        ],
        "scores": [5, 2, 3, 1, 2],
        "rationales": [
            "Skor 5: melibatkan pihak terkait dan mengunci peran serta tenggat.",
            "Skor 2: keputusan final tanpa dialog memicu resistensi.",
            "Skor 3: mengurangi beban tanpa transparansi.",
            "Skor 1: eskalasi sebagai jalan pintas.",
            "Skor 2: memecah koordinasi dan mengancam hasil.",
        ],
        "explanation": "Kepemimpinan lintas unit bekerja melalui pelibatan, kejelasan kewenangan, dan kesepakatan peran yang dapat dievaluasi.",
    },
    {
        "stem": "Anggota tim Anda di {satuan} berkinerja menurun karena masalah keluarga. Pekerjaan {layanan} menumpuk. Tindakan paling tepat adalah ...",
        "options": [
            "Membicarakan secara empatik, menyepakati penyesuaian beban sementara, dan mengatur pembagian tugas tim",
            "Memberi peringatan tertulis agar ia memperbaiki kinerja segera",
            "Membiarkan tanpa pembicaraan karena urusan pribadi",
            "Memindahkan seluruh tugasnya ke anggota lain tanpa penjelasan",
            "Mengumumkan penurunan kinerjanya dalam rapat tim",
        ],
        "scores": [5, 3, 1, 2, 1],
        "rationales": [
            "Skor 5: empati disertai solusi beban kerja dan kejelasan tim.",
            "Skor 3: tindakan formal sebelum memahami akar masalah.",
            "Skor 1: pembiaran membuat pekerjaan terbengkalai.",
            "Skor 2: memindahkan beban tanpa dialog dan tanpa rencana.",
            "Skor 1: mempermalukan anggota tim.",
        ],
        "explanation": "Masalah kinerja dibahas secara privat dan empatik, diikuti penyesuaian beban yang wajar serta pembagian tugas yang jelas.",
    },
    {
        "stem": "Tim Anda di {satuan} berhasil menyelesaikan program {layanan} lebih cepat. Salah satu anggota mengklaim keberhasilan itu sebagai hasil kerjanya sendiri di rapat. Tindakan paling tepat adalah ...",
        "options": [
            "Menegaskan kontribusi seluruh tim dengan data, mengapresiasi semua pihak, dan membahas perilaku tersebut secara privat",
            "Membiarkan klaim itu agar tim tidak berkonflik",
            "Mengkritik anggota tersebut di depan rapat",
            "Melaporkan anggota tersebut kepada atasan tanpa pembicaraan",
            "Mengurangi peran anggota tersebut pada proyek berikutnya",
        ],
        "scores": [5, 2, 4, 3, 3],
        "rationales": [
            "Skor 5: mengoreksi informasi secara faktual dan menangani perilaku secara privat.",
            "Skor 2: membiarkan ketidakadilan pengakuan.",
            "Skor 4: benar secara substansi, tetapi mempermalukan di forum.",
            "Skor 3: eskalasi sebelum dialog.",
            "Skor 3: tindakan tanpa pembinaan.",
        ],
        "explanation": "Kepemimpinan menjaga keadilan pengakuan dengan data, sekaligus membina perilaku secara privat agar hubungan kerja tetap sehat.",
    },
    {
        "stem": "Anda ditugaskan memimpin rekan yang sebelumnya sederajat dan lebih senior di {satuan}. Ia enggan menerima arahan Anda. Tindakan paling tepat adalah ...",
        "options": [
            "Membicarakan peran baru secara terbuka, menjelaskan dasar penugasan, dan melibatkan pengalamannya dalam perencanaan",
            "Menggunakan kewenangan formal untuk memaksa kepatuhan",
            "Membiarkannya bekerja sesuai keinginannya agar tidak konflik",
            "Meminta atasan memindahkannya ke tim lain",
            "Membatasi aksesnya terhadap informasi pekerjaan",
        ],
        "scores": [5, 2, 3, 3, 1],
        "rationales": [
            "Skor 5: membangun penerimaan peran dan memanfaatkan pengalaman.",
            "Skor 2: paksaan formal tanpa membangun kerja sama.",
            "Skor 3: menghindari konflik, tetapi mengorbankan koordinasi.",
            "Skor 3: eskalasi sebelum upaya dialog.",
            "Skor 1: membatasi informasi menghambat pekerjaan.",
        ],
        "explanation": "Transisi peran berhasil bila dibicarakan terbuka, dasar penugasan jelas, dan pengalaman pihak yang lebih senior dilibatkan secara produktif.",
    },
]
