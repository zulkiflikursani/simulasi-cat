"""Skenario TKP — Pengambilan keputusan dan tanggung jawab."""

TKP_KEPUTUSAN = [
    {
        "stem": "Program {layanan} di {satuan} harus dilanjutkan atau dihentikan bulan ini. Data evaluasi baru tersedia sebagian dan anggaran tersisa terbatas. Tindakan paling tepat adalah ...",
        "options": [
            "Mengumpulkan data yang tersedia, menetapkan kriteria keputusan, dan memutuskan secara terdokumentasi dengan rencana pemantauan",
            "Melanjutkan program karena sudah berjalan sejak lama",
            "Menghentikan program untuk menghemat anggaran",
            "Menunda keputusan sampai seluruh data lengkap tanpa batas waktu",
            "Menyerahkan keputusan kepada pihak yang paling berkepentingan",
        ],
        "scores": [5, 2, 2, 3, 1],
        "rationales": [
            "Skor 5: keputusan berbasis kriteria, terdokumentasi, dan dipantau.",
            "Skor 2: melanjutkan tanpa dasar evaluasi.",
            "Skor 2: menghentikan tanpa menilai dampak.",
            "Skor 3: menunda tanpa batas waktu menghambat layanan.",
            "Skor 1: melepas tanggung jawab keputusan.",
        ],
        "explanation": "Keputusan dengan informasi terbatas tetap dapat dipertanggungjawabkan bila kriterianya jelas, didokumentasikan, dan disertai pemantauan.",
    },
    {
        "stem": "Dalam pelaksanaan {layanan} di {satuan}, muncul pilihan antara prosedur yang lebih lambat namun pasti dan jalur cepat yang belum diatur. Warga sangat membutuhkan. Tindakan paling tepat adalah ...",
        "options": [
            "Mengikuti prosedur yang berlaku sambil mengusulkan percepatan resmi dan menjelaskan situasi kepada warga",
            "Mengambil jalur cepat demi kebutuhan warga",
            "Mengikuti prosedur tanpa menjelaskan apa pun kepada warga",
            "Meminta warga memilih jalur yang mereka inginkan",
            "Menunda layanan sampai jalur cepat diatur",
        ],
        "scores": [5, 2, 3, 1, 2],
        "rationales": [
            "Skor 5: patuh prosedur, proaktif mengusulkan perbaikan, dan transparan.",
            "Skor 2: melanggar prosedur meskipun niatnya baik.",
            "Skor 3: patuh, tetapi tidak komunikatif.",
            "Skor 1: melepas tanggung jawab kepada warga.",
            "Skor 2: menunda layanan yang dibutuhkan.",
        ],
        "explanation": "Kepatuhan prosedur tetap diutamakan, disertai inisiatif memperbaiki aturan dan komunikasi terbuka kepada warga.",
    },
    {
        "stem": "Anda mengetahui bahwa keputusan atasan mengenai {layanan} di {satuan} berpotensi merugikan kelompok rentan, tetapi keputusan itu sudah diumumkan. Tindakan paling tepat adalah ...",
        "options": [
            "Menyampaikan analisis dampak secara tertulis melalui jalur resmi dan mengusulkan mitigasi bagi kelompok terdampak",
            "Melaksanakan tanpa catatan karena keputusan sudah diumumkan",
            "Menyampaikan keberatan melalui media sosial",
            "Menolak melaksanakan tanpa penjelasan",
            "Membiarkan karena bukan kewenangan Anda",
        ],
        "scores": [5, 2, 1, 3, 2],
        "rationales": [
            "Skor 5: keberatan berbasis analisis melalui kanal resmi disertai solusi.",
            "Skor 2: melaksanakan tanpa mencatat risiko.",
            "Skor 1: menempuh jalur publik tanpa menyelesaikan masalah internal.",
            "Skor 3: menolak tanpa memberi alternatif.",
            "Skor 2: pembiaran terhadap dampak yang diketahui.",
        ],
        "explanation": "Tanggung jawab keputusan diwujudkan dengan analisis dampak tertulis dan usulan mitigasi melalui jalur yang tepat.",
    },
    {
        "stem": "Dua unit di {satuan} mengajukan usulan berbeda untuk perbaikan {layanan}, masing-masing mengklaim paling efektif. Data pembanding belum tersedia. Tindakan paling tepat adalah ...",
        "options": [
            "Menguji kedua usulan dalam skala kecil dengan indikator yang sama, lalu memutuskan berdasarkan hasil",
            "Memilih usulan dari unit yang lebih senior",
            "Menggabungkan kedua usulan tanpa pengujian",
            "Memilih usulan dengan anggaran terkecil",
            "Menunda perbaikan sampai data lengkap tersedia",
        ],
        "scores": [5, 2, 3, 2, 3],
        "rationales": [
            "Skor 5: keputusan berbasis uji skala kecil dan indikator yang sama.",
            "Skor 2: keputusan berdasarkan senioritas.",
            "Skor 3: penggabungan tanpa pengujian berisiko tidak efektif.",
            "Skor 2: memilih berdasarkan biaya saja.",
            "Skor 3: menunda perbaikan yang diperlukan.",
        ],
        "explanation": "Uji skala kecil dengan indikator yang sama menghasilkan dasar keputusan yang lebih kuat daripada senioritas, biaya, atau penggabungan tanpa pengujian.",
    },
    {
        "stem": "Anda mengambil keputusan operasional pada program {layanan} di {satuan} dan hasilnya tidak sesuai harapan. Atasan meminta penjelasan. Tindakan paling tepat adalah ...",
        "options": [
            "Menjelaskan dasar keputusan, data yang dipakai, dampak yang terjadi, dan langkah perbaikan yang akan diambil",
            "Menyalahkan data yang diberikan pihak lain",
            "Menjelaskan hanya hasil baiknya saja",
            "Meminta keputusan dianggap sebagai instruksi atasan",
            "Menyatakan bahwa risiko tidak dapat diprediksi",
        ],
        "scores": [5, 1, 1, 2, 2],
        "rationales": [
            "Skor 5: akuntabel, jujur, dan berorientasi perbaikan.",
            "Skor 1: melempar tanggung jawab.",
            "Skor 1: menyembunyikan informasi.",
            "Skor 2: mengalihkan keputusan kepada atasan.",
            "Skor 2: menghindari pembelajaran dari hasil.",
        ],
        "explanation": "Akuntabilitas keputusan berarti menjelaskan dasar, data, dampak, dan langkah perbaikan secara terbuka.",
    },
]
