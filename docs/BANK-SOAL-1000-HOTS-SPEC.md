# Spesifikasi Bank Soal CPNS HOTS — 1.000 Soal

| Metadata | Nilai |
|---|---|
| Versi | 1.0 |
| Tanggal | 26 November 2026 |
| Status | Spesifikasi produksi; soal belum semuanya ditulis |
| Target | 1.000 soal latihan HOTS TWK, TIU, dan TKP |
| Output utama | 20 paket latihan berisi 50 soal |
| Manifest | `BANK-SOAL-1000-HOTS-MANIFEST.csv` |
| Panduan penyelesaian | `FAST-TRACK-HOTS-CPNS.md` |
| Integrasi | Selaras dengan PRD CAT CPNS bagian import soal dan penilaian |

> **Batas klaim:** dokumen ini adalah spesifikasi, blueprint, contoh soal, dan manifest 1.000 slot. Manifest berstatus `PLANNED` bukan berarti 1.000 soal sudah tersedia. Soal hanya boleh berstatus `PUBLISHED` setelah ditulis, diverifikasi, dan disetujui reviewer.

---

## 1. Tujuan

Membangun bank soal latihan CPNS yang:

1. Berisi tepat 1.000 soal dengan identitas unik.
2. Menguji penalaran tingkat analisis, evaluasi, dan transfer konteks, bukan sekadar hafalan.
3. Memiliki kunci jawaban yang dapat dipertanggungjawabkan.
4. Menyertakan cara pengerjaan cepat yang logis dan dapat diajarkan seperti kelas bimbel.
5. Dapat diimpor ke aplikasi CAT tanpa mengubah skema secara sepihak.
6. Menghasilkan paket latihan yang seimbang dan tidak mudah ditebak pola kuncinya.

Bank ini adalah **materi latihan internal**, bukan pernyataan bahwa distribusi atau aturan resmi CPNS sudah sesuai dengan ketentuan terbaru. Setiap rujukan hukum dan aturan resmi harus diverifikasi pada tanggal publikasi.

---

## 2. Definisi Soal HOTS

Setiap soal wajib memenuhi minimal satu kondisi berikut:

- Menggabungkan dua atau lebih informasi untuk mencapai simpulan.
- Membandingkan alternatif dan menentukan yang paling tepat berdasarkan alasan.
- Mengidentifikasi asumsi, kelemahan argumen, atau hubungan sebab-akibat.
- Menerapkan konsep pada situasi baru.
- Menyusun urutan tindakan atau solusi berdasarkan beberapa kendala.
- Menggunakan data untuk mengambil keputusan, bukan hanya mengingat definisi.

### Tingkat kognitif

| Kode | Tingkat | Karakteristik |
|---|---|---|
| L2 | Analisis | Memecah informasi, membandingkan, menemukan pola, menerapkan rumus |
| L3 | Evaluasi | Menilai keabsahan simpulan, memilih alasan terkuat, menilai dampak kebijakan |
| L4 | Transfer/Kreasi | Menyelesaikan konteks baru, menyusun solusi atau urutan tindakan |

Tidak ada soal hafalan murni L1 dalam bank ini. Target bank: **L2 60%, L3 30%, L4 10%**.

### Kesulitan

- **EASY:** penalaran langsung dengan satu atau dua langkah.
- **MEDIUM:** memerlukan beberapa langkah dan penyaringan opsi.
- **HARD:** menuntut integrasi informasi, kewaspadaan terhadap jebakan, atau evaluasi beberapa alternatif.

Target bank: Easy 15%, Medium 50%, Hard 35%.

---

## 3. Arsitektur Bank

- 20 paket latihan.
- Setiap paket berisi 50 soal.
- Setiap paket berisi 20 TWK, 20 TIU, dan 10 TKP.
- Total: `20 × 50 = 1.000 soal`.
- Setiap soal hanya memiliki satu `external_id` dan satu posisi dalam satu paket.
- Urutan paket dapat diacak saat simulasi, tetapi manifest tetap menjadi acuan audit.
- Durasi latihan usulan: 75 menit per paket, dapat dikonfigurasi. Ini durasi latihan, bukan klaim durasi resmi CPNS.
- Paket Free 10 soal aplikasi dapat diambil dari salah satu paket tanpa mengubah bank utama.

### Kode paket

`HOTS-050-T01` sampai `HOTS-050-T20`.

---

## 4. Distribusi Materi

### 4.1 Ringkasan

| Kategori | Jumlah | Persentase |
|---|---:|---:|
| TWK | 400 | 40% |
| TIU | 400 | 40% |
| TKP | 200 | 20% |
| **Total** | **1.000** | **100%** |

### 4.2 TWK — 400 soal

| Kode subtopik | Materi | Jumlah | Fokus HOTS |
|---|---|---:|---|
| TWK-NAS | Nasionalisme dan cinta tanah air | 60 | Menilai sikap dan kebijakan yang mencerminkan kepentingan bangsa |
| TWK-PAN | Pancasila dan penerapan nilai | 70 | Menyelesaikan konflik nilai dan memilih penerapan yang paling konsisten |
| TWK-UUD | UUD 1945 dan sistem ketatanegaraan | 90 | Analisis kewenangan lembaga, hubungan norma, dan kasus ketatanegaraan |
| TWK-BTK | Bhinneka Tunggal Ika dan toleransi | 40 | Menilai respons terhadap keberagaman dan potensi diskriminasi |
| TWK-PKN | Pendidikan kewarganegaraan dan nilai kebangsaan | 40 | Menganalisis peran warga negara dan tanggung jawab konstitusional |
| TWK-PEMDA | Pemerintahan daerah dan otonomi | 60 | Menganalisis pembagian urusan, koordinasi, dan akuntabilitas kebijakan daerah |
| TWK-TANTANGAN | Tantangan bangsa dan ketahanan nasional | 40 | Menilai prioritas solusi ancaman, disinformasi, dan polarisasi |
| **Total TWK** | | **400** | |

### 4.3 TIU — 400 soal

| Kode subtopik | Materi | Jumlah | Fokus HOTS |
|---|---|---:|---|
| TIU-ANALOGI | Analogi dan relasi | 40 | Menentukan relasi yang paling spesifik dan konsisten |
| TIU-SILOGISME | Silogisme dan logika proposisi | 50 | Menarik simpulan valid dan mengenali inversi serta generalisasi |
| TIU-MAKNA | Hubungan makna dan argumen | 30 | Membedakan premis, simpulan, asumsi, dan penguat |
| TIU-BACAAN | Pemahaman bacaan | 80 | Menemukan ide pokok, simpulan, gagasan penjelas, dan sikap penulis |
| TIU-DERET | Deret angka dan pola | 50 | Mengenali pola tingkat dua, selang, atau kombinasi operasi |
| TIU-ARITMATIKA | Aritmatika sosial dan keuangan | 40 | Menyelesaikan masalah bertahap, persen, rasio, dan nilai waktu |
| TIU-PROPORSI | Proporsi dan perbandingan | 25 | Membandingkan dua skala dan menilai perubahan relatif |
| TIU-DATA | Data, tabel, dan logika kuantitatif | 25 | Menginterpretasi data dan menolak simpulan yang tidak didukung |
| TIU-FIGURAL | Figural, rotasi, dan pola spasial | 60 | Mental rotation, cermin, susunan, dan perubahan posisi |
| **Total TIU** | | **400** | |

Catatan: satu subtopik figural memerlukan gambar. Naskah teks wajib menyertakan deskripsi aksesibilitas dan kunci visual; soal tanpa aset gambar tidak boleh dipublikasikan.

### 4.4 TKP — 200 soal

| Kode subtopik | Situasi | Jumlah | Fokus HOTS |
|---|---|---:|---|
| TKP-INTEGRITAS | Integritas dan antikorupsi | 40 | Menolak konflik kepentingan tanpa merusak proses |
| TKP-PELAYANAN | Pelayanan publik | 40 | Menyeimbangkan prosedur, kebutuhan warga, dan akuntabilitas |
| TKP-KERJASAMA | Kerja sama dan kepemimpinan | 35 | Mengelola konflik tim dan tanggung jawab kolektif |
| TKP-ETOS | Etos kerja dan adaptasi | 35 | Mengelola perubahan, tekanan, dan pembelajaran |
| TKP-KEPUTUSAN | Pengambilan keputusan dan tanggung jawab | 30 | Memilih tindakan dengan konsekuensi dan bukti terbaik |
| TKP-TEKNOLOGI | Teknologi dan informasi | 20 | Menjaga kerahasiaan, verifikasi, dan penggunaan data |
| **Total TKP** | | **200** | |

### 4.5 Distribusi tingkat kognitif

| Kategori | L2 | L3 | L4 | Total |
|---|---:|---:|---:|---:|
| TWK | 240 | 120 | 40 | 400 |
| TIU | 240 | 120 | 40 | 400 |
| TKP | 120 | 60 | 20 | 200 |
| **Total** | **600** | **300** | **100** | **1.000** |

### 4.6 Distribusi kesulitan

| Kategori | Easy | Medium | Hard | Total |
|---|---:|---:|---:|---:|
| TWK | 40 | 220 | 140 | 400 |
| TIU | 80 | 200 | 120 | 400 |
| TKP | 30 | 80 | 90 | 200 |
| **Total** | **150** | **500** | **350** | **1.000** |

---

## 5. Komposisi Per Paket

Setiap paket wajib memenuhi:

| Komponen | Target |
|---|---:|
| TWK | 20 soal |
| TIU | 20 soal |
| TKP | 10 soal |
| TOTAL | 50 soal |
| Pilihan ganda | 40 soal |
| TKP | 10 soal |
| L2 | 30 soal |
| L3 | 15 soal |
| L4 | 5 soal |
| Easy | 7–8 soal |
| Medium | 25 soal |
| Hard | 17–18 soal |

Distribusi akhir per paket mengikuti manifest dan tetap memenuhi total kategori. Jangan memindahkan soal antar-kategori hanya demi mengejar angka sulit/mudah.

---

## 6. Format Soal dan Kunci

### 6.1 Pilihan ganda — TWK dan TIU

- Tipe: `SINGLE_CHOICE`.
- Lima opsi: A sampai E.
- Tepat satu jawaban paling benar.
- Kunci: `correct_option`.
- Semua opsi harus berada pada level abstraksi dan panjang yang sebanding.
- Dilarang menggunakan “semua jawaban benar”, “tidak ada jawaban”, atau petunjuk gramatikal yang membocorkan jawaban.

### 6.2 TKP

- Tipe: `TKP`.
- Lima opsi respons terhadap situasi.
- Kunci: `score_a`, `score_b`, `score_c`, `score_d`, `score_e`.
- Setiap opsi memiliki bobot 1 sampai 5, masing-masing digunakan satu kali.
- Bobot 5 merupakan tindakan paling tepat; bobot 1 paling tidak tepat.
- Kunci bukan huruf, melainkan **kumpulan skor**. Admin dan pengembang tidak boleh menyederhanakannya menjadi `correct_option`.
- Alasan pemberian skor wajib dijelaskan per opsi.

### 6.3 Keseimbangan kunci

Target keseimbangan digunakan untuk mencegah pola, bukan untuk memaksa jawaban yang keliru:

- Pada setiap paket terdapat 40 soal pilihan ganda.
- Target masing-masing huruf A–E muncul 8 kali.
- Pada setiap paket terdapat 10 soal TKP.
- Target opsi dengan skor 5 untuk masing-masing huruf muncul 2 kali.
- Untuk seluruh bank, target kunci pilihan ganda A–E masing-masing 160 kali.
- Opsi skor 5 TKP A–E masing-masing 40 kali.
- Jika kualitas jawaban bertentangan dengan target, kualitas menang; reviewer mencatat deviasi dan keseimbangan diperbaiki pada soal lain.

---

## 7. Skema Data Kanonis

Gunakan satu record JSON per soal sebagai sumber utama. XLSX/CSV dibuat dari sumber ini untuk import aplikasi.

### 7.1 Field wajib

```json
{
  "external_id": "CPNS-HOTS-TIU-ARITMATIKA-0001",
  "category": "TIU",
  "subtopic_code": "TIU-ARITMATIKA",
  "package_code": "HOTS-050-T01",
  "package_position": 1,
  "question_type": "SINGLE_CHOICE",
  "cognitive_level": "L2",
  "difficulty": "MEDIUM",
  "stem": "Teks pertanyaan.",
  "options": {
    "A": "Opsi A.",
    "B": "Opsi B.",
    "C": "Opsi C.",
    "D": "Opsi D.",
    "E": "Opsi E."
  },
  "answer_key": {
    "correct_option": "C"
  },
  "explanation": "Penjelasan lengkap mengapa C paling tepat dan mengapa opsi lain kurang tepat.",
  "fast_track": {
    "time_target_seconds": 90,
    "steps": ["Langkah 1", "Langkah 2"],
    "rule_or_formula": "Rumus atau pola yang digunakan.",
    "elimination": "Cara menyisihkan opsi dengan cepat.",
    "traps": ["Jebakan yang harus dihindari."]
  },
  "source_refs": ["Sumber atau dasar penalaran."],
  "version": 1,
  "author": "Penulis",
  "reviewer": "Reviewer",
  "review_status": "DRAFT"
}
```

### 7.2 Field khusus TKP

```json
{
  "question_type": "TKP",
  "answer_key": {
    "score_a": 1,
    "score_b": 5,
    "score_c": 3,
    "score_d": 2,
    "score_e": 4
  },
  "option_rationales": {
    "A": "Alasan skor 1.",
    "B": "Alasan skor 5.",
    "C": "Alasan skor 3.",
    "D": "Alasan skor 2.",
    "E": "Alasan skor 4."
  }
}
```

### 7.3 Aturan metadata

- `external_id` tidak boleh berubah setelah dipakai attempt.
- `package_position` mengikuti manifest.
- `version` bertambah saat isi soal, opsi, kunci, atau pembahasan berubah.
- `review_status`: `DRAFT`, `EXPERT_REVIEW`, `REVISION`, `APPROVED`, `PUBLISHED`.
- `source_refs` wajib untuk TWK dan bacaan; untuk TIU/TKP dapat berisi dasar logika atau rubrik.
- `reviewer` tidak boleh sama dengan `author` pada soal yang sudah `APPROVED`.

---

## 8. Pemetaan ke Import PRD

| Field kanonis | Field import PRD | Catatan |
|---|---|---|
| `external_id` | `external_id` | Langsung |
| `category` | `category` | TWK, TIU, TKP |
| `stem` | `stem` | Langsung |
| `options.A` sampai `options.E` | `option_a` sampai `option_e` | Di-flatten |
| `question_type` | `question_type` | `SINGLE_CHOICE` atau `TKP` |
| `answer_key.correct_option` | `correct_option` | Hanya pilihan ganda |
| `answer_key.score_a` sampai `score_e` | `score_a` sampai `score_e` | Hanya TKP |
| `explanation` | `explanation` | Langsung |
| `difficulty` | `difficulty` | EASY, MEDIUM, HARD |
| `package_code` | `package_code` | Langsung |
| `tags` | `tags` | Dibuat dari subtopik dan ciri HOTS |

### Field yang perlu ditambahkan ke skema aplikasi

Sebelum import produksi, PRD/skema aplikasi perlu mendukung:

- `subtopic_code`
- `cognitive_level`
- `package_position`
- `fast_track_json`
- `option_rationales_json`
- `source_refs_json`
- `author`
- `reviewer`
- `review_status`

Jika belum didukung, simpan field tersebut di bank konten dan jangan membuang metadata saat import.

---

## 9. Contoh Soal Lengkap

Contoh berikut menunjukkan standar mutu. Contoh bukan pengganti reviewer untuk seluruh bank.

### 9.1 TIU — Aritmatika bertahap

**Soal**

Pada suatu seleksi, 1.200 orang mendaftar. Sebanyak 45% lulus seleksi administrasi. Dari yang lulus administrasi, dua pertiga lulus seleksi kompetensi. Dari yang lulus kompetensi, 75% lulus seleksi akhir. Berapa orang yang tidak lulus seleksi akhir?

A. 720  
B. 810  
C. 930  
D. 1.080  
E. 1.110

**Kunci:** C

**Cara cepat**

`Lolos akhir = 1.200 × 45% × 2/3 × 75% = 270`  
`Tidak lolos = 1.200 − 270 = 930`

**Jebakan**

- Menghitung 75% dari seluruh pendaftar, bukan dari yang lulus kompetensi.
- Melupakan tahap administrasi.
- Membalik urutan operasi dan menghasilkan 810.

### 9.2 TIU — Silogisme

**Soal**

Semua analis yang lulus sertifikasi menguasai analisis data. Sebagian peserta pelatihan adalah analis yang lulus sertifikasi. Simpulan yang pasti benar adalah …

A. Semua peserta pelatihan menguasai analisis data.  
B. Sebagian peserta pelatihan tidak menguasai analisis data.  
C. Sebagian peserta pelatihan menguasai analisis data.  
D. Semua analis yang lulus sertifikasi adalah peserta pelatihan.  
E. Sebagian peserta pelatihan bukan analis.

**Kunci:** C

**Cara cepat**

1. Premis pertama: semua analis bersertifikat berada dalam kelompok penguasa analisis data.
2. Premis kedua: ada peserta pelatihan yang termasuk analis bersertifikat.
3. Bagian dari peserta pelatihan pasti berada di irisan kedua kelompok.

**Jebakan**

- Membalik kuantifier “semua” menjadi “semua peserta”.
- Menyimpulkan ada yang tidak menguasai analisis data; premis tidak memberikan informasi itu.

### 9.3 TIU — Deret angka

**Soal**

4, 10, 24, 46, 78, …

A. 118  
B. 120  
C. 122  
D. 124  
E. 126

**Kunci:** B

**Cara cepat**

Selisih: `6, 14, 22, 32`. Selisih kedua: `8, 8, 8`. Selisih berikutnya `42`, sehingga suku berikutnya `78 + 42 = 120`.

**Jebakan**

- Melihat selisih pertama sebagai pola utama.
- Menambahkan 40 tanpa memeriksa kenaikan selisih.

### 9.4 TWK — Analisis prinsip ketatanegaraan

**Soal**

Pemerintah daerah menerapkan kebijakan pembatasan kegiatan warga untuk mengurangi gangguan keamanan. Kebijakan hanya mengatur kelompok tertentu tanpa dasar yang jelas, uji konsekuensi, dan batas waktu. Evaluasi yang paling tepat adalah …

A. Kebijakan sah karena memiliki tujuan keamanan.  
B. Kebijakan tidak sesuai prinsip negara hukum karena pembatasan harus memiliki dasar yang jelas, proporsional, dan dapat dipertanggungjawabkan.  
C. Kebijakan sah asalkan diterbitkan oleh kepala daerah.  
D. Kebijakan tidak sah karena pemerintah daerah tidak pernah dapat membatasi kegiatan warga.  
E. Kebijakan dapat dibiarkan karena masyarakat akan mengevaluasinya sendiri.

**Kunci:** B

**Cara cepat**

1. Tujuan yang baik tidak cukup; periksa dasar, cakupan, proporsionalitas, dan akuntabilitas.
2. Opsi B menguji seluruh unsur tersebut.
3. A dan C hanya melihat tujuan atau wewenang formal.
4. D terlalu absolut; E mengabaikan kewajiban negara mengawasi kebijakan.

### 9.5 TKP — Integritas dan konflik kepentingan

**Soal**

Rekan meminta Anda mengubah tanggal kehadiran dalam laporan karena ia terlambat menginput data. Ia menakutkan bahwa keterlambatan itu akan memengaruhi penilaian tim. Situasi ini diketahui atasan, tetapi atasan belum memberikan instruksi. Tindakan yang paling tepat adalah …

A. Mengubah tanggalnya sesuai permintaan rekan agar tim tidak terkena dampak.  
B. Menolak perubahan yang tidak sesuai fakta, mengonfirmasi ketentuan kepada atasan, dan membantu membuat koreksi transparan sesuai prosedur.  
C. Memarahi rekan di depan tim agar kejadian tersebut menjadi pelajaran.  
D. Menghapus pesan rekan dan tidak terlibat lebih lanjut.  
E. Menyerahkan masalah sepenuhnya kepada admin tanpa memastikan tindak lanjut.

**Kunci skor**

| Opsi | Skor |
|---|---:|
| A | 1 |
| B | 5 |
| C | 3 |
| D | 2 |
| E | 4 |

**Cara cepat**

Utamakan kejujuran data, prosedur, dan penyelesaian yang tetap menjaga hubungan kerja. B menolak tindakan salah sekaligus menawarkan solusi. A dan D merusak integritas; C tidak proporsional; E kurang memiliki ownership.

---

## 10. Standar Fast Track per Soal

Setiap soal wajib memiliki `fast_track` yang memuat:

1. **Target waktu:** realistis menurut tipe soal.
2. **Langkah pengerjaan:** 2 sampai 5 langkah singkat.
3. **Pola/rumus:** hanya yang relevan.
4. **Eliminasi:** cara membuang opsi dengan aman.
5. **Jebakan:** kesalahan yang paling sering dilakukan.
6. **Cara cek:** satu pemeriksaan cepat sebelum mengunci jawaban.

Aturan gaya:

- Bahasa Indonesia langsung dan mudah diucapkan pengajar.
- Satu ide per kalimat.
- Utamakan “apa yang diketahui → apa yang ditanya → operasi apa”.
- Shortcut harus tetap menghasilkan jawaban yang benar secara logis.
- Dilarang mengajarkan menebak dari posisi kunci, panjang opsi, atau pola huruf.
- Jangan menyebut “pasti A” kecuali memang dibuktikan oleh isi soal.

Panduan lengkap ada di `FAST-TRACK-HOTS-CPNS.md`.

---

## 11. Rubrik Mutu Soal

Setiap soal dinilai dengan skala 0–2 per dimensi. Minimum 18 dari 20 tanpa dimensi bernilai 0.

| Dimensi | Pertanyaan pemeriksaan |
|---|---|
| Ketepatan isi | Apakah konsep, data, dan hukum yang digunakan benar? |
| Keunikan jawaban | Apakah hanya satu jawaban paling tepat? |
| Penalaran HOTS | Apakah soal memerlukan analisis/evaluasi/transfer? |
| Kualitas distraktor | Apakah opsi salah masih masuk akal dan berdasar pada kesalahan umum? |
| Kejelasan bahasa | Apakah pertanyaan bebas dari kata ambigu dan petunjuk jawaban? |
| Kunci dan pembahasan | Apakah kunci dapat dibuktikan langkah demi langkah? |
| Fast track | Apakah cara cepat benar, ringkas, dan dapat diajarkan? |
| Keamanan materi | Apakah soal bebas bias SARA, ujaran kebencian, dan data pribadi? |
| Sumber | Apakah rujukan jelas dan masih berlaku? |
| Keterbacaan | Apakah jumlah kata dan struktur kalimat sesuai target? |

### Gate penerbitan

- `DRAFT`: soal ditulis.
- `EXPERT_REVIEW`: penulis menyelesaikan self-check.
- `REVISION`: reviewer menemukan masalah.
- `APPROVED`: dua orang berbeda menyetujui isi dan kunci.
- `PUBLISHED`: admin memeriksa metadata, paket, dan import.

---

## 12. Aturan Penulisan per Kategori

### TWK

- Gunakan kasus atau pernyataan, bukan definisi tunggal.
- Bedakan tujuan, kewenangan, prosedur, dan akibat.
- Jangan menuntut hafalan nomor pasal bila konsep dapat diuji secara lebih bermakna.
- Jika nomor pasal digunakan, cantumkan sumber dan tanggal verifikasi.
- Hindari generalisasi seperti “selalu”, “tidak pernah”, kecuali memang bagian dari norma yang dirujuk.
- Pertanyaan kebijakan harus memiliki dasar penilaian yang jelas: legalitas, proporsionalitas, kepentingan umum, atau akuntabilitas.

### TIU verbal

- Satu premis tambahan tidak boleh mengubah simpulan yang diminta.
- Bedakan “pasti benar”, “mungkin benar”, dan “tidak dapat disimpulkan”.
- Pada bacaan, jawaban harus didukung teks, bukan pengetahuan umum yang tidak disebutkan.
- Analogi memerlukan relasi yang konsisten pada seluruh pasangan.

### TIU numerikal dan figural

- Angka harus menghasilkan hasil yang masuk akal dan konsisten.
- Hindari pembulatan ganda yang membuat dua opsi sama-sama benar.
- Sebutkan satuan dan basis persen.
- Soal figural wajib memiliki gambar sumber, alt text, dan pemeriksaan orientasi.

### TKP

- Situasi harus menimbulkan pilihan yang realistis, bukan jawaban moral yang terlalu jelas.
- Skor 5 harus menggabungkan kepatuhan, kepentingan bersama, dan tindak lanjut.
- Opsi skor 1 harus benar-benar merugikan atau melanggar prinsip inti.
- Setiap opsi wajib punya alasan skor.
- Hindari opsi yang tampak baik tetapi menyembunyikan konflik kepentingan.

---

## 13. Alur Produksi 1.000 Soal

### Tahap A — Persiapan

1. Setujui blueprint dan manifest.
2. Tetapkan penulis dan reviewer per subtopik.
3. Siapkan template JSON dan contoh soal.
4. Verifikasi daftar rujukan resmi dan lisensi bacaan.

### Tahap B — Produksi per batch

- 10 batch berisi 100 soal.
- Setiap batch mengikuti proporsi kategori dan tingkat kesulitan dalam manifest.
- Setiap subtopik dikerjakan sebagai unit agar terminologi konsisten.
- Penulis mengisi `explanation` dan `fast_track` bersamaan dengan soal.

### Tahap C — Review

1. Self-check penulis.
2. Review isi oleh ahli materi.
3. Review kunci secara independen tanpa melihat kunci penulis terlebih dahulu.
4. Review bahasa dan bias.
5. Uji kecepatan: apakah target waktu dapat dicapai tanpa menebak?
6. Rekonsiliasi kunci dan skor.

### Tahap D — Perakitan paket

1. Cocokkan `external_id` dengan manifest.
2. Pastikan setiap paket 20/20/10.
3. Periksa distribusi kunci dan kesulitan.
4. Pastikan tidak ada soal duplikat atau versi lama.
5. Jalankan validasi otomatis sebelum import.

### Tahap E — Publikasi

1. Import ke lingkungan staging.
2. Jalankan simulasi uji dari awal hingga hasil.
3. Periksa skor pilihan ganda dan TKP.
4. Periksa tampilan pembahasan dan fast track.
5. Publish paket setelah Admin Penuh menyetujui.

---

## 14. Validasi Otomatis Minimum

Bank gagal validasi apabila:

- Jumlah record bukan 1.000.
- Ada `external_id` duplikat atau kosong.
- Ada subtopik atau kategori yang tidak dikenal.
- Ada paket dengan jumlah bukan 50.
- Ada paket dengan komposisi bukan 20 TWK, 20 TIU, 10 TKP.
- Soal pilihan ganda tidak memiliki tepat satu `correct_option`.
- Kunci menunjuk opsi yang tidak ada.
- TKP tidak memiliki lima skor unik 1–5.
- `explanation` atau `fast_track` kosong.
- Soal figural tidak memiliki aset gambar dan alt text.
- Ada soal `APPROVED` dengan penulis dan reviewer yang sama.
- Ada teks yang menyerupai jawaban pada stem secara berlebihan.
- Ada field rahasia atau data pribadi yang tidak perlu.

---

## 15. Kriteria Selesai

Bank 1.000 soal dinyatakan selesai apabila:

1. Manifest berisi tepat 1.000 ID unik.
2. Seluruh slot memiliki record soal, kunci, pembahasan, dan fast track.
3. Seluruh record berstatus `APPROVED` atau `PUBLISHED`.
4. Seluruh 20 paket memenuhi komposisi 20/20/10.
5. Distribusi L2/L3/L4 dan Easy/Medium/Hard sesuai tabel atau memiliki deviasi yang disetujui.
6. Kunci pilihan ganda dan skor 5 TKP telah diuji ulang.
7. Semua soal figural memiliki aset dan alt text.
8. Import staging berhasil tanpa error.
9. Simulasi uji menghasilkan skor yang benar untuk sample jawaban.
10. Tidak ada klaim bahwa bank ini adalah soal resmi CPNS.

---

## 16. Anti-Pattern yang Dilarang

- Menyalin soal berhak cipta tanpa izin.
- Membuat 1.000 variasi angka dari satu templat tanpa variasi penalaran.
- Menggunakan kunci yang bergantung pada pola huruf.
- Membuat pembahasan yang hanya berbunyi “karena jawaban paling tepat”.
- Menyederhanakan TKP menjadi satu jawaban benar tanpa skor tiap opsi.
- Mengarang dasar hukum atau nomor peraturan.
- Menyimpan jawaban di frontend sebagai sumber kebenaran.
- Menyatakan fast track sebagai jalan pintas yang selalu benar tanpa membaca soal.
- Menandai `PUBLISHED` sebelum review independen.

---

## 17. Deliverable yang Diharapkan

| Berkas | Isi | Status awal |
|---|---|---|
| `BANK-SOAL-1000-HOTS-SPEC.md` | Blueprint, skema, standar mutu, contoh | Tersedia |
| `BANK-SOAL-1000-HOTS-MANIFEST.csv` | 1.000 slot dengan metadata perencanaan | Tersedia, status PLANNED |
| `FAST-TRACK-HOTS-CPNS.md` | Strategi kelas bimbel dan target waktu | Tersedia |
| `bank-soal/gen/*.json` | Record soal per paket (1.000 berkas, `DRAFT`) | Tersedia — dibangkitkan `scripts/generate-bank-soal.py` |
| `assets/figural/*` | Gambar figural (SVG) + alt text | Tersedia — 60 SVG, dirujuk `image_url` |
| `answer-audit.csv` | Rekonsiliasi kunci dan skor | Tersedia — `scripts/export-bank.py` |
| `import-staging.csv` | Hasil flatten untuk import CAT | Tersedia — `scripts/export-bank.py` (XLSX dapat dibuat dari CSV ini) |

## 18. Status Pipeline dan Batas Klaim

Pipeline produksi bank soal dijalankan oleh tiga skrip:

| Skrip | Fungsi |
|---|---|
| `scripts/generate-bank-soal.py` | Membangkitkan 1.000 record + manifest + aset figural |
| `scripts/validate-bank-soal.js` | Validasi skema, kuota, keseimbangan kunci, duplikasi stem, placeholder, aset |
| `scripts/export-bank.py` | Menghasilkan `import-staging.csv` dan `answer-audit.csv` |

Aturan yang kini ditegakkan oleh generator:

- Kunci jawaban diturunkan dari isi opsi. Opsi benar dipindahkan ke huruf yang dibutuhkan
  untuk keseimbangan; kunci tidak pernah ditimpa tanpa memindahkan opsi.
- Skor TKP dinormalkan menjadi permutasi 1-5 dan label `Skor N:` pada alasan setiap opsi
  diselaraskan dengan skor tersebut.
- Kuota subtopik mengikuti bab 4 dan komposisi paket 20 TWK / 20 TIU / 10 TKP.
- Soal figural memiliki berkas SVG nyata dan `image_alt_text`.

Batas klaim: seluruh record masih `DRAFT`. Item numerik, figural, dan bacaan diturunkan dari
pola yang dapat dihitung ulang; item TWK dan TKP menggunakan kasus tertulis yang divariasikan
konteksnya. Review isi independen, uji kecepatan, dan rekonsiliasi kunci oleh reviewer berbeda
masih wajib sebelum status `APPROVED` atau `PUBLISHED` (bab 11 dan 13).
