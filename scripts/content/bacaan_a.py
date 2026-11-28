"""Wacana TIU-BACAAN bagian 1 (4 wacana × 10 soal).

Format: passage, judul, questions[] dengan q, options[5], correct (indeks 0-4),
explanation, level, difficulty, steps (langkah fast track khusus soal).
"""

BACAAN_A = [
    {
        "judul": "Efisiensi yang Diukur Sebagian",
        "passage": (
            "Pemotongan anggaran perjalanan dinas dan rapat sering dipakai sebagai bukti efisiensi. "
            "Namun efisiensi sejati bukan sekadar menurunkan belanja, melainkan perbandingan antara hasil layanan "
            "dan sumber daya yang dipakai. Sebuah dinas dapat memangkas anggaran pelatihan hingga sepertiga, tetapi "
            "jika kesalahan layanan meningkat dan warga harus mengulang pengurusan, biaya sosial yang muncul justru "
            "lebih besar. Karena itu, ukuran efisiensi perlu memuat mutu layanan, waktu penyelesaian, dan jumlah "
            "keluhan. Tanpa ukuran hasil, pemotongan anggaran hanya memindahkan beban: dari kas negara ke waktu dan "
            "biaya warga. Efisiensi yang dihitung secara sempit juga mendorong unit kerja menunda pemeliharaan, "
            "yang biayanya muncul lebih besar pada tahun berikutnya."
        ),
        "questions": [
            {
                "q": "Ide pokok wacana tersebut adalah ...",
                "options": [
                    "Efisiensi anggaran harus diukur dari hasil layanan, bukan hanya besarnya belanja",
                    "Pemotongan anggaran perjalanan dinas selalu merugikan warga",
                    "Pelatihan pegawai adalah pos anggaran yang paling sering dipangkas",
                    "Pemeliharaan gedung lebih penting daripada pelatihan pegawai",
                    "Warga menanggung seluruh biaya layanan publik",
                ],
                "correct": 0,
                "explanation": "Kalimat kedua menjadi inti: efisiensi adalah perbandingan hasil layanan dengan sumber daya, bukan sekadar penurunan belanja. Opsi lain adalah contoh atau pernyataan terlalu absolut.",
                "level": "L2",
                "difficulty": "EASY",
                "steps": ["Baca kalimat yang memuat 'efisiensi sejati'", "Bandingkan dengan opsi yang terlalu luas"],
            },
            {
                "q": "Menurut wacana, akibat pemotongan anggaran pelatihan tanpa disertai ukuran hasil adalah ...",
                "options": [
                    "Kesalahan layanan meningkat sehingga warga mengulang pengurusan",
                    "Seluruh pegawai berhenti mengikuti pelatihan",
                    "Anggaran pemeliharaan otomatis bertambah",
                    "Warga berhenti menggunakan layanan publik",
                    "Pemerintah pusat menambah transfer ke daerah",
                ],
                "correct": 0,
                "explanation": "Wacana menyebut kesalahan layanan meningkat dan warga harus mengulang pengurusan sebagai dampak yang menimbulkan biaya sosial lebih besar.",
                "level": "L2",
                "difficulty": "EASY",
                "steps": ["Temukan kalimat yang menyebut 'memangkas anggaran pelatihan'"],
            },
            {
                "q": "Pernyataan 'pemotongan anggaran hanya memindahkan beban' dapat disimpulkan karena ...",
                "options": [
                    "Biaya yang tidak dibayar negara muncul sebagai waktu dan biaya warga",
                    "Warga membayar pajak lebih besar setelah pemotongan",
                    "Anggaran negara tidak pernah cukup untuk layanan",
                    "Pegawai menolak bekerja tanpa anggaran perjalanan",
                    "Pemotongan anggaran selalu disetujui Dewan",
                ],
                "correct": 0,
                "explanation": "Wacana menyebut beban berpindah dari kas negara ke waktu dan biaya warga; itulah dasar simpulan tersebut.",
                "level": "L3",
                "difficulty": "MEDIUM",
                "steps": ["Cari kalimat sesudah pernyataan tersebut", "Hubungkan dengan kata 'waktu dan biaya warga'"],
            },
            {
                "q": "Asumsi yang mendasari argumen penulis adalah ...",
                "options": [
                    "Mutu layanan dan keluhan warga dapat diukur secara cukup andal",
                    "Semua pemotongan anggaran selalu salah",
                    "Warga selalu mengeluh terhadap layanan publik",
                    "Anggaran pelatihan tidak pernah bermanfaat",
                    "Pemeliharaan gedung tidak memerlukan biaya",
                ],
                "correct": 0,
                "explanation": "Penulis menuntut ukuran hasil berupa mutu, waktu, dan keluhan; hal itu mengandalkan asumsi bahwa ketiganya dapat diukur.",
                "level": "L3",
                "difficulty": "HARD",
                "steps": ["Uji negasi: bila mutu tidak dapat diukur, usulan penulis runtuh"],
            },
            {
                "q": "Informasi berikut paling melemahkan argumen penulis apabila benar, yaitu ...",
                "options": [
                    "Unit yang memangkas anggaran pelatihan mencatat penurunan keluhan karena sistem diperbaiki",
                    "Sebagian dinas memangkas anggaran perjalanan dinas",
                    "Warga menilai layanan publik perlu dipercepat",
                    "Pemerintah daerah memiliki keterbatasan anggaran",
                    "Pelatihan pegawai memerlukan biaya yang tidak kecil",
                ],
                "correct": 0,
                "explanation": "Bila pemotongan pelatihan disertai perbaikan sistem dan keluhan turun, klaim bahwa pemotongan menaikkan kesalahan layanan melemah.",
                "level": "L3",
                "difficulty": "HARD",
                "steps": ["Cari bukti yang berlawanan dengan klaim sebab-akibat penulis"],
            },
            {
                "q": "Sikap penulis terhadap pengukuran efisiensi yang hanya memakai besaran belanja adalah ...",
                "options": [
                    "Mengkritik karena mengabaikan hasil layanan",
                    "Mendukung karena mudah dihitung",
                    "Netral karena tidak membahas dampaknya",
                    "Ragu karena data tidak tersedia",
                    "Menerima dengan syarat anggaran naik",
                ],
                "correct": 0,
                "explanation": "Penulis menyebut cara itu 'sempit' dan menimbulkan penundaan pemeliharaan, sehingga sikapnya kritis.",
                "level": "L3",
                "difficulty": "MEDIUM",
                "steps": ["Perhatikan kata evaluatif: 'sempit', 'memindahkan beban'"],
            },
            {
                "q": "Kata 'sempit' pada kalimat terakhir bermakna ...",
                "options": [
                    "Terbatas pada satu ukuran dan mengabaikan dampak lain",
                    "Kecil jumlahnya sehingga tidak berarti",
                    "Sulit dipahami oleh pembaca umum",
                    "Berlaku hanya untuk anggaran daerah",
                    "Tidak memiliki dasar hukum",
                ],
                "correct": 0,
                "explanation": "Konteksnya adalah efisiensi yang hanya dihitung dari belanja, sehingga 'sempit' berarti terbatas cakupan ukurannya.",
                "level": "L2",
                "difficulty": "EASY",
                "steps": ["Ganti kata dengan makna kandidat, uji pada kalimat"],
            },
            {
                "q": "Pernyataan berikut TIDAK didukung wacana, yaitu ...",
                "options": [
                    "Semua pemotongan anggaran selalu menurunkan mutu layanan",
                    "Efisiensi perlu memuat waktu penyelesaian",
                    "Penundaan pemeliharaan menimbulkan biaya lebih besar kemudian",
                    "Jumlah keluhan dapat menjadi ukuran hasil",
                    "Biaya sosial dapat muncul dari pengulangan pengurusan",
                ],
                "correct": 0,
                "explanation": "Wacana menyebut pemotongan tanpa ukuran hasil berisiko, bukan menyatakan semua pemotongan selalu menurunkan mutu.",
                "level": "L3",
                "difficulty": "MEDIUM",
                "steps": ["Waspadai kata 'semua' dan 'selalu'"],
            },
            {
                "q": "Simpulan yang paling tepat dari wacana adalah ...",
                "options": [
                    "Penilaian efisiensi perlu menggabungkan besaran belanja dengan indikator hasil layanan",
                    "Pemotongan anggaran sebaiknya dihentikan seluruhnya",
                    "Warga seharusnya tidak menanggung biaya pengurusan",
                    "Pelatihan pegawai harus diprioritaskan di atas pemeliharaan",
                    "Efisiensi hanya berlaku pada anggaran perjalanan dinas",
                ],
                "correct": 0,
                "explanation": "Rangkaian argumen bermuara pada kebutuhan mengukur efisiensi bersama indikator hasil, bukan pada penghentian pemotongan.",
                "level": "L3",
                "difficulty": "MEDIUM",
                "steps": ["Gabungkan klaim utama dengan usulan penulis di tengah wacana"],
            },
            {
                "q": "Penerapan prinsip wacana pada kondisi berikut paling tepat adalah ...",
                "options": [
                    "Dinas memangkas biaya rapat daring dan mengalihkannya ke perbaikan sistem agar keluhan turun",
                    "Dinas memangkas seluruh pelatihan agar target efisiensi tercapai",
                    "Dinas menunda pemeliharaan karena harga jasa naik",
                    "Dinas menambah perjalanan dinas agar koordinasi lancar",
                    "Dinas menghapus indikator keluhan agar terlihat efisien",
                ],
                "correct": 0,
                "explanation": "Prinsip wacana menuntut pemangkasan yang tetap menjaga hasil layanan, misalnya mengalihkan sumber daya ke perbaikan sistem.",
                "level": "L4",
                "difficulty": "HARD",
                "steps": ["Cari opsi yang menurunkan belanja sekaligus menjaga hasil"],
            },
        ],
    },
    {
        "judul": "Digitalisasi dan Warga yang Tertinggal",
        "passage": (
            "Digitalisasi layanan publik sering dipromosikan sebagai jalan pintas menuju efisiensi. Antrean berkurang, "
            "berkas tercatat, dan biaya administrasi turun. Namun data partisipasi menunjukkan bahwa kelompok lanjut usia, "
            "warga berpenghasilan rendah, dan penduduk daerah terpencil tetap bergantung pada layanan tatap muka. "
            "Ketika loket ditutup dengan alasan seluruh proses sudah daring, kelompok tersebut kehilangan akses, bukan "
            "mendapat kemudahan. Persoalan ini bukan alasan untuk menunda digitalisasi, melainkan alasan untuk merancang "
            "kanal ganda: layanan daring untuk yang siap, pendampingan dan loket terbatas untuk yang membutuhkan. "
            "Keberhasilan digitalisasi sebaiknya diukur dari bertambahnya warga yang terlayani, bukan dari jumlah "
            "aplikasi yang diluncurkan."
        ),
        "questions": [
            {
                "q": "Gagasan utama wacana tersebut adalah ...",
                "options": [
                    "Digitalisasi perlu disertai kanal layanan bagi warga yang belum siap mengaksesnya",
                    "Digitalisasi layanan publik sebaiknya dihentikan",
                    "Warga lanjut usia tidak membutuhkan layanan publik",
                    "Loket tatap muka lebih efisien daripada layanan daring",
                    "Jumlah aplikasi menentukan keberhasilan layanan",
                ],
                "correct": 0,
                "explanation": "Penulis menolak penundaan digitalisasi, tetapi menuntut kanal ganda; itu gagasan utamanya.",
                "level": "L2",
                "difficulty": "EASY",
                "steps": ["Perhatikan kalimat 'bukan alasan menunda, melainkan alasan merancang kanal ganda'"],
            },
            {
                "q": "Kelompok yang disebut tetap bergantung pada layanan tatap muka adalah ...",
                "options": [
                    "Lanjut usia, berpenghasilan rendah, dan penduduk daerah terpencil",
                    "Pegawai negeri dan tenaga honorer",
                    "Pelajar dan mahasiswa",
                    "Pelaku usaha dan pedagang pasar",
                    "Petugas layanan dan operator sistem",
                ],
                "correct": 0,
                "explanation": "Wacana menyebut ketiga kelompok tersebut secara eksplisit.",
                "level": "L2",
                "difficulty": "EASY",
                "steps": ["Cari daftar kelompok pada kalimat kedua"],
            },
            {
                "q": "Alasan penulis menolak penutupan loket dengan alasan 'sudah daring' adalah ...",
                "options": [
                    "Sebagian warga kehilangan akses karena tidak mampu memakai kanal daring",
                    "Loket tatap muka lebih murah dioperasikan",
                    "Sistem daring sering mengalami gangguan",
                    "Pegawai loket belum mendapat pelatihan",
                    "Pemerintah belum memiliki aturan digitalisasi",
                ],
                "correct": 0,
                "explanation": "Wacana menyatakan kelompok tersebut 'kehilangan akses, bukan mendapat kemudahan'.",
                "level": "L2",
                "difficulty": "MEDIUM",
                "steps": ["Cari kalimat yang menjelaskan akibat penutupan loket"],
            },
            {
                "q": "Asumsi yang diperlukan agar usulan kanal ganda dapat dijalankan adalah ...",
                "options": [
                    "Ada sumber daya untuk menyediakan pendampingan dan loket terbatas",
                    "Seluruh warga akhirnya akan memakai layanan daring",
                    "Aplikasi layanan tidak memerlukan pemeliharaan",
                    "Warga bersedia membayar biaya tambahan",
                    "Pendampingan dapat dilakukan tanpa petugas",
                ],
                "correct": 0,
                "explanation": "Kanal ganda memerlukan pendampingan dan loket, yang mengandaikan tersedianya sumber daya.",
                "level": "L3",
                "difficulty": "HARD",
                "steps": ["Tanyakan: apa yang harus benar agar usulan bisa dijalankan?"],
            },
            {
                "q": "Pernyataan yang paling melemahkan usulan penulis adalah ...",
                "options": [
                    "Biaya penyediaan kanal ganda jauh melebihi manfaat yang diterima warga",
                    "Sebagian warga sudah memakai layanan daring",
                    "Jumlah keluhan layanan menurun setelah digitalisasi",
                    "Pemerintah daerah memiliki anggaran terbatas",
                    "Aplikasi layanan diluncurkan bertahap",
                ],
                "correct": 0,
                "explanation": "Bila biaya kanal ganda melebihi manfaat, usulan tidak lagi rasional; opsi lain tidak menyentuh kelayakan usulan.",
                "level": "L3",
                "difficulty": "HARD",
                "steps": ["Cari informasi yang menyerang kelayakan, bukan sekadar fakta pendukung"],
            },
            {
                "q": "Ukuran keberhasilan yang disarankan penulis adalah ...",
                "options": [
                    "Bertambahnya jumlah warga yang benar-benar terlayani",
                    "Jumlah aplikasi yang diluncurkan",
                    "Besarnya penghematan anggaran administrasi",
                    "Kecepatan peluncuran sistem baru",
                    "Jumlah pegawai yang dilatih teknologi",
                ],
                "correct": 0,
                "explanation": "Kalimat terakhir secara eksplisit menyebut ukuran itu.",
                "level": "L2",
                "difficulty": "EASY",
                "steps": ["Baca kalimat penutup"],
            },
            {
                "q": "Sikap penulis terhadap digitalisasi layanan publik adalah ...",
                "options": [
                    "Mendukung dengan syarat inklusivitas akses dijaga",
                    "Menolak karena merugikan warga miskin",
                    "Netral tanpa penilaian",
                    "Mendukung penuh tanpa catatan",
                    "Ragu karena data partisipasi tidak jelas",
                ],
                "correct": 0,
                "explanation": "Penulis menyebut digitalisasi bukan alasan untuk ditunda, tetapi harus dirancang inklusif.",
                "level": "L3",
                "difficulty": "MEDIUM",
                "steps": ["Perhatikan struktur 'bukan ... melainkan ...'"],
            },
            {
                "q": "Pernyataan berikut TIDAK sesuai wacana, yaitu ...",
                "options": [
                    "Digitalisasi harus dihentikan sampai seluruh warga melek teknologi",
                    "Antrean berkurang setelah digitalisasi",
                    "Berkas tercatat lebih rapi pada layanan daring",
                    "Kelompok terpencil tetap membutuhkan layanan tatap muka",
                    "Keberhasilan diukur dari warga yang terlayani",
                ],
                "correct": 0,
                "explanation": "Wacana justru menyatakan persoalan akses bukan alasan menunda digitalisasi.",
                "level": "L3",
                "difficulty": "MEDIUM",
                "steps": ["Cari opsi yang bertentangan dengan kalimat 'bukan alasan untuk menunda'"],
            },
            {
                "q": "Simpulan paling tepat dari wacana adalah ...",
                "options": [
                    "Efisiensi digital harus dinilai dari perluasan akses, bukan dari pengurangan kanal layanan",
                    "Loket tatap muka sebaiknya dipertahankan selamanya",
                    "Warga lanjut usia sebaiknya diwakili keluarga dalam pengurusan",
                    "Aplikasi layanan publik perlu dikurangi jumlahnya",
                    "Digitalisasi hanya cocok untuk daerah perkotaan",
                ],
                "correct": 0,
                "explanation": "Penulis menekankan ukuran keberhasilan pada warga terlayani, yang berarti perluasan akses.",
                "level": "L3",
                "difficulty": "MEDIUM",
                "steps": ["Gabungkan kritik penutupan loket dengan ukuran keberhasilan"],
            },
            {
                "q": "Penerapan paling sesuai prinsip wacana adalah ...",
                "options": [
                    "Membuka layanan daring sekaligus menyediakan petugas pendamping di kecamatan terpencil",
                    "Menutup semua loket setelah aplikasi diluncurkan",
                    "Mewajibkan seluruh warga memiliki ponsel pintar",
                    "Menunda digitalisasi sampai semua warga terlatih",
                    "Menambah aplikasi baru setiap tahun",
                ],
                "correct": 0,
                "explanation": "Kanal ganda diwujudkan dengan layanan daring sekaligus pendampingan bagi yang membutuhkan.",
                "level": "L4",
                "difficulty": "HARD",
                "steps": ["Cari opsi yang memuat dua kanal sekaligus"],
            },
        ],
    },
]
