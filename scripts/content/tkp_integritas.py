"""Skenario TKP — Integritas dan antikorupsi.

Format tiap item: stem, options (5), scores (5, sejajar opsi, unik 1-5),
rationales (5, sejajar opsi), explanation.
"""

TKP_INTEGRITAS = [
    {
        "stem": "Rekan di {satuan} meminta Anda memundurkan tanggal kehadiran pada laporan {layanan} karena ia terlambat menginput data. Ia khawatir penilaian tim terdampak. Atasan mengetahui situasi ini tetapi belum memberi instruksi. Tindakan paling tepat adalah ...",
        "options": [
            "Menolak perubahan yang tidak sesuai fakta, mengonfirmasi ketentuan kepada atasan, dan membantu koreksi transparan sesuai prosedur",
            "Mengubah tanggal sesuai permintaan agar tim tidak terkena dampak",
            "Memarahi rekan di depan tim agar menjadi pelajaran",
            "Menghapus pesan rekan dan tidak terlibat lebih lanjut",
            "Menyerahkan masalah sepenuhnya kepada admin tanpa memastikan tindak lanjut",
        ],
        "scores": [5, 1, 3, 2, 4],
        "rationales": [
            "Skor 5: menolak data tidak benar sekaligus memberi solusi koreksi yang sah.",
            "Skor 1: memalsukan data dan melanggar integritas laporan.",
            "Skor 3: benar menolak, tetapi cara menegur tidak proporsional.",
            "Skor 2: menghindari tanggung jawab dan membiarkan kesalahan berlanjut.",
            "Skor 4: prosedural, tetapi kurang memiliki tanggung jawab menuntaskan.",
        ],
        "explanation": "Kunci skor 5 menggabungkan kejujuran data, kepatuhan prosedur, dan tindak lanjut. Memalsukan tanggal merusak integritas; menegur di depan umum tidak proporsional; menghindar atau melempar ke pihak lain tidak menyelesaikan masalah.",
    },
    {
        "stem": "Penyedia jasa {layanan} menawarkan hadiah pribadi kepada Anda agar proses verifikasi berkas di {satuan} dipercepat, padahal berkasnya belum lengkap. Tindakan paling tepat adalah ...",
        "options": [
            "Menolak hadiah, mencatat tawaran tersebut, dan memproses berkas sesuai kelengkapan yang berlaku",
            "Menerima hadiah tetapi tetap memproses sesuai aturan",
            "Menerima hadiah dan mempercepat proses karena warga membutuhkan",
            "Menolak hadiah tanpa mencatat dan tanpa menjelaskan aturan",
            "Meneruskan berkas ke rekan lain agar Anda tidak terlibat",
        ],
        "scores": [5, 2, 1, 3, 4],
        "rationales": [
            "Skor 5: menolak gratifikasi, mendokumentasikan, dan tetap prosedural.",
            "Skor 2: tetap menerima hadiah yang berpotensi konflik kepentingan.",
            "Skor 1: menerima suap dan melanggar prosedur.",
            "Skor 3: menolak, tetapi tidak mendokumentasikan dan tidak mengedukasi.",
            "Skor 4: menghindari konflik, namun tidak menuntaskan dan tidak mencatat.",
        ],
        "explanation": "Gratifikasi harus ditolak dan dilaporkan. Menolak tanpa pencatatan melemahkan pengawasan; meneruskan berkas tidak menghapus risiko konflik kepentingan.",
    },
    {
        "stem": "Anda menemukan selisih kas pada laporan {layanan} di {satuan}. Rekan yang menangani menyarankan menutup selisih itu dengan dana kegiatan lain agar laporan tetap seimbang. Tindakan paling tepat adalah ...",
        "options": [
            "Menolak penutupan selisih, menelusuri penyebab, dan melaporkan temuan melalui jalur pengawasan internal",
            "Menutup selisih dengan dana kegiatan lain agar laporan seimbang",
            "Menunggu audit berikutnya tanpa melakukan penelusuran",
            "Mengganti angka pada laporan agar selisih hilang",
            "Meminta rekan menyelesaikan sendiri tanpa pelaporan",
        ],
        "scores": [5, 1, 2, 1, 3],
        "rationales": [
            "Skor 5: transparan, menelusuri akar masalah, dan melaporkan melalui kanal resmi.",
            "Skor 1: menutupi selisih dengan dana lain, melanggar akuntabilitas.",
            "Skor 2: membiarkan masalah tanpa tindakan.",
            "Skor 1: memalsukan laporan keuangan.",
            "Skor 3: menyerahkan tanpa memastikan tindak lanjut.",
        ],
        "explanation": "Selisih kas wajib ditelusuri dan dilaporkan. Menutup dengan dana lain atau mengubah angka adalah pemalsuan; menunggu audit tanpa tindakan memperbesar risiko.",
    },
    {
        "stem": "Dalam rapat penetapan vendor {layanan} di {satuan}, salah satu peserta rapat adalah pemilik perusahaan yang ikut menawar. Anda mengetahui hubungan tersebut. Tindakan paling tepat adalah ...",
        "options": [
            "Menyampaikan konflik kepentingan dalam rapat dan mengusulkan peserta tersebut tidak ikut menilai",
            "Membiarkan karena penetapan dilakukan secara kolektif",
            "Mendukung vendor tersebut bila penawarannya paling murah",
            "Menyampaikan setelah rapat selesai kepada panitia lain",
            "Meminta peserta tersebut menandatangani surat pernyataan tanpa mengubah proses",
        ],
        "scores": [5, 2, 1, 3, 4],
        "rationales": [
            "Skor 5: konflik kepentingan diungkap saat keputusan masih dapat dikoreksi.",
            "Skor 2: mengabaikan konflik kepentingan yang nyata.",
            "Skor 1: mendukung pihak yang berkonflik kepentingan.",
            "Skor 3: terlambat karena keputusan sudah diambil.",
            "Skor 4: ada upaya administratif, tetapi tidak menghilangkan konflik.",
        ],
        "explanation": "Konflik kepentingan harus diungkap sebelum keputusan diambil dan pihak terkait harus keluar dari penilaian. Pernyataan tertulis tanpa pengeluaran dari proses tidak cukup.",
    },
    {
        "stem": "Saat mengelola data penerima {layanan} di {satuan}, Anda diminta mengirimkan daftar lengkap nomor identitas warga ke grup percakapan untuk mempercepat koordinasi. Tindakan paling tepat adalah ...",
        "options": [
            "Menolak mengirim data pribadi, menawarkan ringkasan agregat, dan mengarahkan koordinasi ke kanal resmi yang aman",
            "Mengirim daftar lengkap karena koordinasi perlu cepat",
            "Mengirim sebagian data tanpa memberi tahu alasan pembatasannya",
            "Mengirim data hanya kepada peserta yang dikenal",
            "Membiarkan permintaan tanpa penjelasan",
        ],
        "scores": [5, 1, 3, 2, 4],
        "rationales": [
            "Skor 5: melindungi data pribadi sekaligus memberi alternatif yang memenuhi kebutuhan kerja.",
            "Skor 1: membocorkan data pribadi secara masif.",
            "Skor 3: mengurangi risiko, tetapi tetap mengirim data pribadi tanpa dasar.",
            "Skor 2: masih membuka data ke pihak yang tidak berwenang.",
            "Skor 4: menolak, tetapi tanpa solusi koordinasi.",
        ],
        "explanation": "Data pribadi hanya boleh diakses pihak berwenang melalui kanal aman. Menawarkan data agregat menjaga koordinasi tanpa membocorkan identitas.",
    },
]
