# Product Requirements Document (PRD)
## Aplikasi Computer-Assisted Test CAT CPNS

| Metadata | Nilai |
|---|---|
| Nama produk | CAT CPNS |
| Versi dokumen | 0.9 — Draft untuk validasi |
| Tanggal | 26 November 2026 |
| Status | Belum disetujui untuk implementasi |
| Pemilik produk | Ditentukan |
| Dokumen terkait | Template import soal, spesifikasi API, desain UI/UX, kebijakan privasi |
| Catatan | Target, harga, aturan resmi CPNS, dan keputusan yang bertanda `P0` harus dikonfirmasi sebelum rilis |

---

## 1. Ringkasan Eksekutif

CAT CPNS adalah aplikasi latihan ujian yang menyediakan bank soal, simulasi ujian, penilaian otomatis, dan riwayat hasil. Admin mengelola soal melalui template Excel/CSV serta mengatur paket simulasi. Peserta dapat menggunakan layanan sebagai pengguna **Free** atau **Berbayar**.

Aturan produk utama:

1. Setiap akun terverifikasi mendapatkan **tepat satu attempt Free seumur hidup akun**.
2. Satu attempt Free berisi **tepat 10 soal** dan hanya dapat dimulai satu kali.
3. Pemilik akun adalah alamat email yang telah diverifikasi.
4. Satu akun hanya boleh memiliki **satu perangkat aktif** pada satu waktu.
5. Perangkat baru tidak dapat menjalankan simulasi sampai perangkat lama dicabut atau permintaan peralihan disetujui.
6. Pengguna berbayar memperoleh akses sesuai paket yang dibeli. Status berbayar **tidak** memberi hak multi-perangkat.
7. MAC address, bila tersedia dan sah, hanya menjadi sinyal pendukung pengikatan perangkat. Identitas perangkat utama adalah token acak yang diterbitkan server.

> **Catatan penting:** browser dan aplikasi mobile modern tidak memberikan akses ke MAC address. MAC address juga dapat diubah atau di-randomize oleh sistem operasi. Karena itu, aplikasi tidak dapat menjamin secara absolut bahwa satu orang hanya memakai satu perangkat. Kontrol yang dapat dijanjikan adalah **satu akun, satu sesi perangkat aktif**, diperkuat dengan token perangkat, OTP email, deteksi anomali, audit, dan proses reset yang terkendali.

### Rekomendasi keputusan platform

- **Rekomendasi MVP:** aplikasi web responsif/PWA. Gunakan device token, bukan raw MAC address, sebagai pengikat utama.
- **Bila MAC address wajib menjadi input registrasi:** ubah cakupan menjadi aplikasi desktop yang meminta izin akses jaringan. Tetap gunakan MAC hanya sebagai sinyal sekunder dan siapkan jalur fallback ketika MAC tidak tersedia atau berubah.
- Jangan menjanjikan “anti multi-device 100%” dalam materi pemasaran atau kebijakan pengguna.

---

## 2. Latar Belakang dan Masalah

### 2.1 Masalah yang diselesaikan

- Peserta membutuhkan latihan CPNS yang konsisten, dapat diulang, dan memberikan umpan balik setelah simulasi.
- Operator membutuhkan cara cepat memuat banyak soal tanpa membuat satu per satu melalui antarmuka.
- Bisnis membutuhkan pemisahan jelas antara layanan percobaan gratis dan layanan berbayar.
- Pengelola akun membutuhkan pembatasan pemakaian akun lintas perangkat tanpa memblokir pengguna yang mengganti atau kehilangan perangkat.

### 2.2 Asumsi yang digunakan dalam PRD

Asumsi berikut adalah **usulan desain**, bukan fakta yang telah divalidasi pasar:

- Target awal adalah peserta persiapan CPNS di Indonesia.
- Bahasa antarmuka adalah Bahasa Indonesia.
- MVP dapat dibangun sebagai aplikasi web responsif/PWA dengan panel admin berbasis web.
- Admin memulai operasional dengan satu peran Admin Penuh. Pemisahan peran lanjutan dapat menyusul.
- Pembayaran dilakukan melalui payment gateway yang integrasinya ditentukan pada fase desain teknis.
- Aturan soal dan durasi dapat dikonfigurasi per paket agar operator tidak perlu mengubah kode ketika ketentuan resmi berubah.

### 2.3 Risiko jika asumsi salah

- Bila target utama adalah pengguna mobile dan MAC address diwajibkan, arsitektur MVP harus ditinjau ulang.
- Bila gratis hanya dimaksudkan sebagai demo tanpa hasil, alur penilaian Free perlu disederhanakan.
- Bila paket berbayar menggunakan sistem langganan otomatis, diperlukan kebutuhan pembatalan, pengingat, dan retry pembayaran yang belum tercakup dalam PRD ini.

---

## 3. Tujuan Produk dan Ukuran Keberhasilan

### 3.1 Tujuan

1. Memungkinkan peserta memulai simulasi dengan cepat setelah registrasi dan verifikasi email.
2. Memberikan pengalaman ujian yang stabil: waktu, jawaban, skor, dan hasil tidak hilang saat koneksi terganggu.
3. Memungkinkan admin mengimpor dan memvalidasi ribuan soal secara terkontrol.
4. Mencegah kuota Free digunakan berulang melalui logout, reinstall, atau perpindahan perangkat.
5. Mengaktifkan akses berbayar hanya setelah pembayaran terkonfirmasi.
6. Membatasi penggunaan satu akun pada satu perangkat aktif dengan jejak audit yang dapat ditinjau.

### 3.2 Metrik produk

Belum ada baseline. Target berikut adalah target awal yang perlu disetujui, bukan hasil aktual.

| Metrik | Definisi | Target awal |
|---|---|---|
| Aktivasi registrasi | Email terverifikasi / registrasi yang diajukan | ≥ 70% |
| Penyelesaian simulasi | Attempt selesai / attempt dimulai | ≥ 90% |
| Ketepatan kuota Free | Akun dengan attempt Free > 1 | 0 kasus |
| Ketepatan jumlah soal Free | Attempt Free dengan jumlah soal bukan 10 | 0 kasus |
| Keberhasilan import | Batch valid selesai tanpa intervensi manual / batch diunggah | ≥ 95% |
| Konversi Free ke Berbayar | Pembelian pertama / pengguna Free yang attempt-nya selesai | Ditentukan setelah baseline |
| Waktu respons simpan jawaban | p95 dari submit jawaban hingga konfirmasi server | ≤ 1 detik |
| Ketersediaan layanan ujian | Bulan uptime / total waktu bulanan | ≥ 99,5% |

### 3.3 Metrik anti-penyalahgunaan

- Jumlah permintaan peralihan perangkat.
- Jumlah reset perangkat oleh admin.
- Jumlah akun yang dicabut perangkatnya karena anomali.
- Jumlah percobaan login gagal dan OTP gagal.
- Jumlah attempt yang dimulai dari lokasi/IP atau pola perangkat tidak lazim.
- Jumlah sengketa kuota atau pembayaran.

Raw MAC address tidak boleh dikirim ke alat analitik.

---

## 4. Cakupan Produk

### 4.1 Termasuk dalam MVP

- Registrasi, login, logout, verifikasi email, dan reset password.
- Pengikatan satu akun ke satu perangkat aktif.
- Permintaan peralihan perangkat dan pencabutan perangkat lama.
- Bank soal dengan tipe pilihan ganda dan TKP.
- Import soal melalui XLSX dan CSV.
- Validasi, pratinjau, commit, dan audit import.
- Pengelolaan paket soal/simulasi.
- Simulasi ujian dengan timer, navigasi soal, autosave, dan auto-submit.
- Penilaian otomatis dan riwayat hasil.
- Kuota Free satu attempt dengan tepat 10 soal.
- Paket berbayar, entitlement, pencatatan pembayaran, dan aktivasi akses.
- Panel admin untuk mengelola pengguna, soal, paket, attempt, perangkat, dan pembayaran.
- Kebijakan privasi, persetujuan perangkat, serta penghapusan atau anonimisasi data sesuai retensi.

### 4.2 Di luar cakupan MVP

- Aplikasi native Android/iOS.
- Proctoring dengan kamera, pengenalan wajah, atau audio.
- Pembuatan soal menggunakan AI.
- Forum, live class, atau mentor online.
- Paket berlangganan dengan auto-renewal.
- Pembayaran melalui transfer manual sebagai sumber aktivasi utama.
- Jaminan lolos CPNS atau klaim kesesuaian penuh dengan aturan resmi terbaru tanpa verifikasi operator.
- Penegakan identitas satu manusia satu akun secara absolut.

### 4.3 Prioritas

- **P0 / Must:** wajib ada agar produk dapat dirilis.
- **P1 / Should:** penting untuk kualitas operasional, tetapi dapat dipisahkan dari rilis awal bila ada mitigasi manual.
- **P2 / Could:** pengembangan lanjutan.

---

## 5. Aktor dan Hak Akses

| Aktor | Hak utama | Batasan |
|---|---|---|
| Tamu | Melihat halaman publik, mendaftar, login | Tidak dapat memulai attempt |
| Peserta Free | Memulai satu attempt Free seumur hidup akun, melihat riwayat dan hasil attempt tersebut (skor + kunci jawaban, **tanpa** penjelasan/fast-track) | Tepat 10 soal; tidak dapat attempt Free kedua |
| Peserta Berbayar | Mengakses paket sesuai entitlement aktif, memulai attempt berbayar, melihat riwayat, penjelasan, dan fast-track semua jawaban | Tetap satu perangkat aktif; akses mengikuti masa berlaku dan kuota paket |
| Admin Penuh | Mengelola bank soal, import, paket, pengguna, entitlement, perangkat, pembayaran, dan audit | Tidak boleh mengubah attempt/riwayat secara diam-diam; semua tindakan penting diaudit |
| Support | Membantu registrasi, pembayaran, dan peralihan perangkat | Pada MVP, akses reset perangkat memerlukan persetujuan Admin Penuh |
| Sistem Pembayaran | Mengirim notifikasi status transaksi | Tidak memiliki akses langsung ke entitlement tanpa validasi webhook |

Prinsip akses: peserta hanya dapat membaca data miliknya sendiri. Admin hanya boleh mengakses data yang diperlukan untuk dukungan dan operasional.

---

## 6. Aturan Bisnis Utama

### 6.1 Kuota Free

| Kode | Aturan |
|---|---|
| FREE-01 | Setiap akun yang emailnya terverifikasi mendapat `free_attempt_granted = 1`. |
| FREE-02 | `free_attempt_consumed` hanya bertambah dari 0 menjadi 1. |
| FREE-03 | Kuota bersifat seumur hidup akun dan tidak di-reset oleh logout, reinstall, reset password, atau peralihan perangkat. |
| FREE-04 | Attempt Free harus berisi tepat 10 soal aktif dari paket Free yang ditetapkan. |
| FREE-05 | Kuota dipesan secara atomik saat pengguna menekan tombol konfirmasi **Mulai**, bukan saat halaman simulasi dibuka. |
| FREE-06 | Bila bank soal tidak mencukupi, layanan tidak boleh mengurangi jumlah soal dan tidak boleh mengonsumsi kuota. |
| FREE-07 | Attempt yang dimulai dapat dilanjutkan pada perangkat yang sama selama belum selesai atau kedaluwarsa. Refresh tidak membuat attempt baru. |
| FREE-08 | Attempt yang ditinggalkan tetap menggunakan kuota. Sistem menandainya selesai/kedaluwarsa sesuai timer. |
| FREE-09 | Setelah submit atau waktu habis, pengguna Free memperoleh hasil: skor dan **kunci jawaban** 10 soal tersebut. Free **tidak** mendapat penjelasan/pembahasan atau fast-track (ala bimbel). |
| FREE-10 | Upgrade ke Berbayar tidak mengembalikan atau menggandakan kuota Free. Attempt berbayar menggunakan entitlement terpisah. |
| FREE-11 | Penjelasan lengkap dan fast-track untuk semua jawaban eksklusif untuk peserta Berbayar. Peserta Free hanya melihat jawaban (benar/salah + kunci jawaban) tanpa penjelasan. |

### 6.2 Pengikatan perangkat

| Kode | Aturan |
|---|---|
| DEV-01 | Satu akun hanya boleh memiliki satu perangkat berstatus `ACTIVE`. |
| DEV-02 | Perangkat yang sama dikenali melalui kombinasi device token, installation ID, dan sinyal perangkat yang tersedia. |
| DEV-03 | Browser/PWA tidak boleh mengklaim membaca MAC address. |
| DEV-04 | Bila platform menyediakan MAC/NIC identifier, nilai tersebut dinormalisasi, di-hash dengan kunci server, lalu disimpan sebagai sinyal. Raw MAC tidak disimpan di database atau log. |
| DEV-05 | Login dari perangkat baru tidak otomatis mencabut perangkat lama. Sistem menampilkan peringatan dan meminta verifikasi email. |
| DEV-06 | Peralihan perangkat mencabut perangkat lama dan mengaktifkan perangkat baru setelah verifikasi berhasil. |
| DEV-07 | Usulan awal: peralihan mandiri memiliki cooldown 24 jam dan maksimal 3 kali dalam 30 hari. Batas ini dapat dikonfigurasi. |
| DEV-08 | Perangkat yang hilang atau tidak dapat diakses dapat dilepas melalui alur Support dengan verifikasi dan persetujuan Admin. |
| DEV-09 | Status Berbayar tidak mengubah batas satu perangkat aktif. |
| DEV-10 | Percobaan peralihan, reset, dan pencabutan dicatat dalam audit log dan memicu notifikasi email pemilik akun. |
| DEV-11 | IP address, User-Agent, atau lokasi tidak boleh dijadikan identitas perangkat tunggal karena nilainya dapat berubah. |
| DEV-12 | Satu perangkat dapat mengakses lebih dari satu akun pada MVP. Risiko multi-akun untuk menyalahgunakan Free tetap ada dan ditangani melalui deteksi anomali serta kebijakan penggunaan wajar. |

### 6.3 Paket Berbayar

- Harga, masa berlaku, jumlah attempt, dan paket soal **belum ditentukan** dan harus menjadi keputusan bisnis P0.
- Sistem harus mendukung atribut paket: `plan_code`, nama, harga, masa berlaku, kuota attempt, status, dan deskripsi.
- Kuota attempt dapat berupa angka tertentu atau tidak terbatas selama entitlement aktif.
- Pembelian hanya menambah entitlement setelah pembayaran berstatus sukses dan tervalidasi.
- Redirect pembayaran sukses tidak cukup untuk mengaktifkan akses. Aktivasi harus berdasarkan webhook atau hasil verifikasi server ke gateway.
- Webhook yang sama hanya boleh diproses satu kali secara efektif.
- Entitlement kedaluwarsa menghentikan pembuatan attempt baru. Attempt yang sudah berjalan boleh diselesaikan dan disimpan.
- Pembatalan, refund, chargeback, dan upgrade/downgrade harus mengubah entitlement melalui transaksi yang diaudit.
- Admin dapat memberikan entitlement manual hanya dengan alasan wajib dan pencatatan audit.

---

## 7. Alur Pengguna Utama

### 7.1 Registrasi dan verifikasi email

1. Pengguna membuka halaman registrasi.
2. Pengguna memasukkan email, password, nama, dan menyetujui Ketentuan Layanan serta Kebijakan Privasi.
3. Sistem memvalidasi format email, kekuatan password, dan belum ada akun aktif dengan email tersebut.
4. Sistem mengirim OTP 6 digit dengan masa berlaku 10 menit.
5. Pengguna memasukkan OTP.
6. Setelah email terverifikasi, sistem menerbitkan device token dan memasangkan akun ke perangkat tersebut.
7. Jika token perangkat sudah terikat ke akun lain, sistem meminta peralihan alih-alih menimpa binding secara diam-diam.
8. Akun mendapat satu kuota Free setelah verifikasi berhasil.

Aturan OTP:

- OTP disimpan dalam bentuk hash.
- Maksimal 5 percobaan tebak per OTP.
- Pengiriman ulang dibatasi 1 kali per 60 detik dan 5 kali per alamat email per jam.
- Kegagalan dan keberhasilan verifikasi dicatat tanpa menyimpan OTP di log.

### 7.2 Login pada perangkat terikat

1. Pengguna memasukkan email dan password.
2. Sistem memeriksa status akun dan perangkat.
3. Bila perangkat aktif sama, login dilanjutkan.
4. Bila perangkat berbeda, sistem meminta OTP email dan menampilkan dampak peralihan.
5. Setelah verifikasi, perangkat lama berstatus `REVOKED` dan perangkat baru `ACTIVE`.
6. Attempt lama yang belum selesai dinonaktifkan atau diselesaikan sesuai timer; jawaban yang sudah tersimpan tidak dihapus.

### 7.3 Memulai attempt Free

1. Pengguna membuka daftar simulasi.
2. Sistem menampilkan sisa kuota Free dan masa berlaku entitlement.
3. Pengguna memilih paket Free.
4. Halaman konfirmasi menyatakan: ini attempt Free pertama dan terakhir, berisi tepat 10 soal, dan kuota terpakai setelah menekan Mulai.
5. Setelah konfirmasi, server memvalidasi paket, bank soal, kuota, perangkat, dan waktu secara atomik.
6. Server mengambil snapshot 10 soal dan opsi jawaban, lalu membuat attempt.
7. Pengguna masuk ke ruang ujian dengan timer server.
8. Jawaban disimpan otomatis dan dapat diubah sebelum submit.
9. Saat waktu habis, server melakukan auto-submit dan penilaian.
10. Pengguna Free melihat skor dan kunci jawaban (benar/salah) tanpa penjelasan/fast-track. Pengguna Berbayar melihat skor, rincian kategori, jawaban benar/salah, dan penjelasan semua jawaban.

### 7.4 Membeli dan menggunakan paket Berbayar

1. Pengguna memilih paket yang tersedia.
2. Sistem menampilkan harga, masa berlaku, jumlah attempt, dan ketentuan refund.
3. Sistem membuat transaksi berstatus `PENDING`.
4. Pengguna menyelesaikan pembayaran pada gateway.
5. Server memvalidasi webhook/status transaksi.
6. Sistem membuat atau memperbarui entitlement dan mengirim konfirmasi email.
7. Pengguna memulai attempt berbayar sesuai kuota paket.
8. Sistem mencatat pemakaian attempt dan menampilkan sisa kuota.

### 7.5 Peralihan atau kehilangan perangkat

1. Pengguna memilih **Ganti Perangkat** atau **Perangkat Hilang**.
2. Sistem memverifikasi identitas melalui OTP email.
3. Untuk peralihan mandiri, sistem menampilkan perangkat lama yang akan dicabut dan waktu cooldown.
4. Setelah konfirmasi, perangkat lama dicabut dan perangkat baru diaktifkan.
5. Untuk perangkat hilang, pengguna mengajukan tiket. Support memeriksa riwayat transaksi dan aktivitas mencurigakan.
6. Admin Penuh menyetujui atau menolak reset dengan alasan.
7. Sistem mengirim notifikasi hasil keputusan ke email pemilik akun.

---

## 8. Kebutuhan Fungsional

### 8.1 Akun dan autentikasi

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| AUTH-01 | P0 | Registrasi dengan email dan password | Email unik, password tidak disimpan plaintext, akun belum aktif sebelum verifikasi |
| AUTH-02 | P0 | Verifikasi email dengan OTP | OTP kedaluwarsa dan rate limit bekerja |
| AUTH-03 | P0 | Login dan logout | Sesi dapat dicabut dan aktivitas login tercatat |
| AUTH-04 | P0 | Reset password | Token sekali pakai, kedaluwarsa, dan sesi lama dicabut |
| AUTH-05 | P0 | Pemblokiran akun | Akun yang diblokir tidak dapat memulai attempt |
| AUTH-06 | P1 | Riwayat login | Pengguna dapat melihat perangkat dan waktu login terbaru |

### 8.2 Perangkat

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| DEV-01 | P0 | Penerbitan dan penyimpanan device token | Token acak, tidak dapat ditebak, dan tidak memuat email |
| DEV-02 | P0 | Binding satu perangkat aktif | Dua perangkat tidak boleh berstatus `ACTIVE` untuk akun yang sama |
| DEV-03 | P0 | Validasi perangkat pada setiap attempt | Attempt baru ditolak bila perangkat bukan milik akun atau sudah dicabut |
| DEV-04 | P0 | Peralihan perangkat dengan OTP | Perangkat lama dicabut setelah verifikasi, bukan sebelumnya |
| DEV-05 | P0 | Audit reset perangkat | Admin, waktu, alasan, perangkat lama, dan perangkat baru tercatat |
| DEV-06 | P1 | Deteksi anomali perangkat | Perubahan pola dapat memicu review tanpa langsung membekukan semua akun |
| DEV-07 | P1 | Pengumpulan sinyal MAC/NIC pada platform yang mendukung | Raw nilai tidak disimpan dan tersedia fallback tanpa MAC |

### 8.3 Bank soal dan import

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| Q-01 | P0 | Bank soal dengan versi | Soal yang pernah digunakan attempt lama tetap memiliki snapshot yang dapat dibaca |
| Q-02 | P0 | Tipe pilihan ganda | Satu opsi jawaban benar, skor dapat dikonfigurasi |
| Q-03 | P0 | Tipe TKP | Setiap opsi memiliki bobot skor, bukan hanya benar/salah |
| Q-04 | P0 | Template XLSX | Template memuat definisi kolom dan contoh valid |
| Q-05 | P0 | Template CSV UTF-8 | Parser menolak encoding atau struktur yang tidak sesuai |
| Q-06 | P0 | Dry-run import | Sistem menampilkan jumlah valid, invalid, duplikat, dan akan dibuat/diperbarui |
| Q-07 | P0 | Validasi per baris | Laporan memuat nomor baris, kode kesalahan, kolom, dan pesan yang dapat ditindaklanjuti |
| Q-08 | P0 | Commit atomik | Secara default, satu baris invalid menggagalkan seluruh batch |
| Q-09 | P0 | Create-only dan upsert | Upsert hanya berjalan bila external ID tersedia dan mode dipilih eksplisit |
| Q-10 | P0 | Idempotensi import | Retry dengan import key yang sama tidak membuat soal ganda |
| Q-11 | P0 | Status draft/aktif/arsip | Hanya soal aktif yang dapat masuk paket rilis |
| Q-12 | P1 | Rollback batch | Admin dapat membatalkan efek batch yang belum dipakai attempt |
| Q-13 | P1 | Pencarian dan filter soal | Admin dapat mencari berdasarkan teks, kategori, tipe, status, dan batch |
| Q-14 | P1 | Riwayat versi | Perubahan soal lama tidak menimpa hasil attempt historis |

### 8.4 Paket dan simulasi

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| EXAM-01 | P0 | Daftar paket dan akses | Pengguna hanya melihat paket yang boleh diakses |
| EXAM-02 | P0 | Konfirmasi sebelum attempt | Dampak kuota ditampilkan sebelum mulai |
| EXAM-03 | P0 | Reservasi kuota atomik | Permintaan bersamaan tidak dapat memakai kuota yang sama dua kali |
| EXAM-04 | P0 | Snapshot soal attempt | Urutan, opsi, skor, dan versi soal tidak berubah selama attempt |
| EXAM-05 | P0 | Timer server | Refresh tidak memperpanjang waktu; timer tetap konsisten antar-perangkat |
| EXAM-06 | P0 | Autosave jawaban | Jawaban terkonfirmasi server dan dapat dipulihkan setelah refresh |
| EXAM-07 | P0 | Navigasi dan flag soal | Pengguna dapat berpindah soal dan menandai soal untuk ditinjau |
| EXAM-08 | P0 | Submit dan auto-submit | Jawaban terakhir diproses sebelum penilaian |
| EXAM-09 | P0 | Penilaian dan hasil | Skor total, skor per kategori, benar/salah. Penjelasan semua jawaban hanya untuk peserta Berbayar; Free hanya kunci jawaban (lihat FREE-09/FREE-11) |
| EXAM-10 | P0 | Riwayat attempt | Pengguna hanya dapat melihat attempt miliknya |
| EXAM-11 | P1 | Batas pemakaian bandwidth | Soal dan pembahasan tidak dapat diunduh massal melalui endpoint tanpa otorisasi |
| EXAM-12 | P1 | Pemulihan sesi ujian | Sesi yang terputus dapat dilanjutkan pada perangkat yang sama selama attempt aktif |

### 8.5 Free dan Berbayar

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| TIER-01 | P0 | Pemberian kuota Free | Akun terverifikasi menerima tepat satu grant Free |
| TIER-02 | P0 | Paket Free tepat 10 soal | Sistem menolak mulai bila paket Free tidak dapat menyediakan 10 soal |
| TIER-03 | P0 | Penolakan attempt Free kedua | Respons menyatakan kuota Free telah digunakan |
| TIER-04 | P0 | Entitlement berbayar | Masa berlaku dan kuota attempt dihitung dari paket yang dibeli |
| TIER-05 | P0 | Aktivasi setelah pembayaran valid | Transaksi pending/gagal tidak memberikan akses |
| TIER-06 | P0 | Idempotensi webhook | Webhook berulang tidak menggandakan entitlement atau kuota |
| TIER-07 | P0 | Pemisahan kuota | Attempt berbayar tidak mengurangi kuota Free dan sebaliknya |
| TIER-08 | P1 | Riwayat pembayaran | Pengguna dapat melihat transaksi dan statusnya |

### 8.6 Panel admin

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| ADM-01 | P0 | Dashboard operasional | Menampilkan jumlah pengguna, attempt, pembayaran, dan import terbaru |
| ADM-02 | P0 | Kelola soal | Admin dapat membuat, mengedit versi, mengaktifkan, dan mengarsipkan soal |
| ADM-03 | P0 | Kelola paket | Admin dapat menyusun paket dan menetapkan jumlah soal, durasi, serta aturan skor |
| ADM-04 | P0 | Kelola pengguna dan entitlement | Perubahan status dan akses memiliki alasan serta audit |
| ADM-05 | P0 | Review perangkat | Admin dapat melihat binding dan mereset dengan persetujuan |
| ADM-06 | P0 | Rekonsiliasi pembayaran | Admin dapat mencocokkan transaksi gateway dengan entitlement |
| ADM-07 | P0 | Audit log | Tindakan sensitif tidak dapat dihapus oleh Admin Penuh |
| ADM-08 | P1 | Pengumuman | Operator dapat menampilkan pemeliharaan atau informasi paket |

---

## 9. Spesifikasi Import Soal

### 9.1 Format file

- XLSX: satu sheet bernama `questions`.
- CSV: UTF-8, pemisah koma, baris pertama adalah header.
- Ukuran awal yang didukung: maksimal 10 MB per file dan 5.000 baris soal.
- Formula Excel tidak boleh dieksekusi. Nilai yang diawali `=`, `+`, `-`, atau `@` harus diperlakukan sebagai teks atau ditolak.
- File harus dipindai dan disimpan di penyimpanan privat; URL unduhan harus kedaluwarsa.

### 9.2 Skema kolom

| Kolom | Wajib | Tipe / nilai | Keterangan |
|---|---|---|---|
| `external_id` | Ya | Teks unik | ID stabil dari operator; dipakai untuk upsert |
| `category` | Ya | `TWK`, `TIU`, `TKP`, atau kategori kustom terdaftar | Kategori harus sudah tersedia di sistem |
| `question_type` | Ya | `SINGLE_CHOICE` atau `TKP` | Menentukan aturan jawaban dan skor |
| `stem` | Ya | Teks | Pertanyaan; tidak boleh kosong |
| `option_a` sampai `option_e` | Minimal A dan B | Teks | Opsi jawaban |
| `correct_option` | Untuk SINGLE_CHOICE | `A` sampai `E` | Satu jawaban benar |
| `score_a` sampai `score_e` | Untuk TKP | Angka | Bobot setiap opsi, mengikuti konfigurasi paket |
| `explanation` | Tidak | Teks | Pembahasan yang tampil setelah attempt selesai |
| `difficulty` | Tidak | `EASY`, `MEDIUM`, `HARD` | Default `MEDIUM` |
| `tags` | Tidak | Daftar dipisah `;` | Untuk pencarian dan komposisi paket |
| `package_code` | Tidak | Kode paket terdaftar | Penempatan awal ke paket draft |
| `status` | Tidak | `DRAFT` atau `ACTIVE` | Default `DRAFT` |

### 9.3 Aturan validasi

1. Header wajib tersedia dan tidak ada kolom wajib yang tidak dikenal.
2. `external_id` unik di dalam file dan di bank soal.
3. Untuk `SINGLE_CHOICE`, `correct_option` wajib dan menunjuk opsi yang terisi.
4. Untuk TKP, skor setiap opsi yang terisi wajib dan berada pada rentang yang ditentukan paket.
5. Opsi tidak boleh duplikat setelah normalisasi spasi dan huruf besar/kecil.
6. Panjang teks dibatasi, misalnya stem 5.000 karakter dan pembahasan 10.000 karakter.
7. HTML dari sumber luar harus disanitasi sebelum ditampilkan.
8. Duplikat soal tidak hanya ditentukan dari `external_id`; sistem juga memberi peringatan untuk stem dan kombinasi opsi yang sangat mirip.
9. Soal aktif tidak ditimpa di tempat. Perubahan membuat versi baru dan mempertahankan versi yang dipakai attempt lama.

### 9.4 Alur import

1. Admin mengunduh template terbaru.
2. Admin mengunggah file.
3. Sistem membuat `import_batch` berstatus `UPLOADED`.
4. Sistem memvalidasi file dan setiap baris.
5. Sistem menampilkan ringkasan serta laporan kesalahan.
6. Admin memilih mode `CREATE_ONLY` atau `UPSERT`.
7. Admin meninjau pratinjau perubahan.
8. Admin menekan **Commit Import**.
9. Sistem memvalidasi ulang dan menulis seluruh perubahan dalam satu transaksi.
10. Sistem menandai batch `COMMITTED`, menyimpan ringkasan, aktor, waktu, dan file sumber.
11. Admin meninjau soal draft dan mengaktifkannya setelah proses editorial selesai.

### 9.5 Kode kesalahan minimum

- `INVALID_FILE_TYPE`
- `INVALID_ENCODING`
- `MISSING_COLUMN`
- `EMPTY_REQUIRED_FIELD`
- `INVALID_CATEGORY`
- `INVALID_QUESTION_TYPE`
- `MISSING_CORRECT_OPTION`
- `INVALID_CORRECT_OPTION`
- `MISSING_TKP_SCORE`
- `INVALID_TKP_SCORE`
- `DUPLICATE_EXTERNAL_ID`
- `POSSIBLE_DUPLICATE_CONTENT`
- `TEXT_TOO_LONG`
- `UNSAFE_CONTENT`

### 9.6 Rollback

- Rollback hanya tersedia untuk batch yang belum digunakan oleh attempt.
- Rollback mengubah status soal yang dibuat batch menjadi `ARCHIVED`; sistem tidak menghapus jejak historis.
- Batch yang sudah dipakai attempt tidak dapat di-rollback; admin harus membuat versi atau paket baru.

---

## 10. Aturan Ujian dan Penilaian

### 10.1 Snapshot attempt

Saat attempt dibuat, sistem menyimpan:

- Paket dan versi paket.
- Soal dan versi soal.
- Urutan soal.
- Urutan opsi bila diacak.
- Aturan skor.
- Waktu mulai dan waktu selesai.
- Jumlah soal.
- Kuota yang digunakan.

Perubahan bank soal setelah attempt dimulai tidak boleh mengubah attempt tersebut.

### 10.2 Timer

- Timer menggunakan waktu server sebagai acuan.
- Waktu yang tersisa dihitung dari `ends_at - server_time`.
- Refresh browser tidak menambah waktu.
- Sistem melakukan auto-submission ketika waktu habis, termasuk bila pengguna tidak menekan tombol selesai.
- Bila request jawaban terakhir datang setelah batas waktu, server menolaknya dan mencatat attempt sebagai kedaluwarsa.

### 10.3 Skor

- Skor per paket dapat dikonfigurasi.
- Usulan default untuk simulasi pilihan ganda: benar 5, salah 0, kosong 0.
- Usulan default TKP: skor mengikuti bobot opsi yang dipilih, umumnya rentang 1–5.
- Default tersebut **bukan klaim bahwa aplikasi mengikuti aturan resmi CPNS terbaru**. Operator harus memverifikasi aturan resmi yang berlaku sebelum paket diterbitkan.
- Nilai ambang kelulusan, bila ditampilkan, harus ditetapkan per paket dan tidak boleh dihardcode dari asumsi lama.

### 10.4 Integritas jawaban

- Jawaban disimpan di server, bukan hanya di browser.
- Setiap penyimpanan jawaban memeriksa kepemilikan attempt, status attempt, waktu, dan binding perangkat.
- Attempt tidak dapat diselesaikan oleh pengguna lain meskipun ID attempt diketahui.
- Riwayat attempt tidak dapat diubah melalui endpoint pengguna.

---

## 11. Model Data Minimum

| Entitas | Kolom utama | Invariant penting |
|---|---|---|
| `users` | id, email, name, password_hash, status, email_verified_at | Email unik setelah normalisasi |
| `user_free_grants` | user_id, granted_attempts, consumed_attempts | granted_attempts = 1; consumed_attempts antara 0 dan 1 |
| `devices` | id, token_hash, installation_id, os, browser, risk_flags | Token tidak disimpan plaintext |
| `device_bindings` | id, user_id, device_id, status, bound_at, revoked_at, revoke_reason | Maksimal satu binding `ACTIVE` per user |
| `device_signal_hashes` | device_id, signal_type, hmac_value | Raw MAC tidak disimpan |
| `device_events` | id, user_id, device_id, event_type, actor_id, metadata, created_at | Tidak dapat diedit oleh pengguna |
| `otp_codes` | id, user_id/email, code_hash, expires_at, attempts | OTP tidak disimpan plaintext |
| `import_batches` | id, file_key, mode, status, total_rows, valid_rows, invalid_rows, idempotency_key, actor_id | Idempotency key unik per operator |
| `questions` | id, external_id, category, type, status, current_version_id | External ID unik |
| `question_versions` | id, question_id, version, stem, explanation, content_hash | Versi immutable setelah dipakai attempt |
| `question_options` | id, question_version_id, label, text, is_correct, score | Label unik per versi |
| `packages` | id, code, title, status, duration_seconds, question_count, scoring_config, version | Paket aktif memiliki versi |
| `package_questions` | id, package_version_id, question_version_id, position | Jumlah aktif sesuai paket |
| `plans` | id, code, name, price, validity_days, attempt_quota, status | Perubahan plan tidak mengubah transaksi lama |
| `orders` | id, user_id, plan_id, amount, status, gateway_order_id | Order ID unik |
| `payments` | id, order_id, provider, provider_payment_id, status, payload_hash | Provider payment ID unik |
| `entitlements` | id, user_id, plan_id, starts_at, expires_at, granted_attempts, consumed_attempts, source | Konsumsi tidak melebihi grant |
| `attempts` | id, user_id, package_version_id, source, status, question_count, started_at, ends_at, submitted_at, score | Question count snapshot tidak berubah |
| `attempt_questions` | id, attempt_id, question_version_id, position, option_order | Soal unik dalam attempt |
| `answers` | attempt_id, attempt_question_id, option_label, saved_at | Satu jawaban final per soal |
| `attempt_results` | attempt_id, total_score, breakdown_json, correct_count, incorrect_count, unanswered_count | Hasil immutable |
| `audit_logs` | id, actor_id, action, entity_type, entity_id, before_after, reason, created_at | Append-only |
| `consents` | user_id, document_version, purpose, accepted_at | Versi dokumen persetujuan tersimpan |

## 12. Stack Teknologi yang Direkomendasikan

### 12.1 Ringkasan Stack

| Layer | Teknologi | Alasan |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS | Web responsif/PWA, satu bahasa dengan backend, mudah di-deploy |
| Backend/API | Next.js API routes atau NestJS (TypeScript) | End-to-end TypeScript, cepat dikembangkan, satu repo monolitik untuk MVP |
| Database utama | PostgreSQL | Relasional, transaksi ACID untuk attempt, pembayaran, dan audit log |
| Cache / session / timer | Redis | Sesi aktif, device binding, timer ujian, dan rate limiting |
| ORM | Prisma atau Drizzle | Migrasi skema berbasis kode, type-safe |
| Pembayaran | Midtrans atau Xendit | Gateway Indonesia, webhook idempotent untuk entitlement |
| Hosting / deploy | Vercel atau Docker + VPS | PWA mudah di-host, opsi self-hosted untuk data lokal |

### 12.2 Alasan Pemilihan

- **TypeScript end-to-end:** Mengurangi konteks-switching antara frontend dan backend, bersama-tipe antara API dan database.
- **PostgreSQL:** Memastikan integritas data ujian dan pembayaran (reservasi kuota atomik, transaksi import, dan audit log).
- **Redis:** Menangani state timer dan sesi perangkat dengan latensi rendah.
- **PWA / Web responsif:** Memenuhi asumsi PRD bagian 2.2 (MVP sebagai aplikasi web), tanpa perlu build native Android/iOS di Tahap 0.

### 12.3 Keputusan Terkait

- MAC address tidak dibaca langsung di browser; device token adalah identitas utama (sesuai DEV-03 dan DEV-11).
- Semua komunikasi melalui TLS (sesuai bagian Keamanan).
- Secret gateway disimpan di environment variable / secret manager, bukan source code.

---

## 12. Kebutuhan Non-Fungsional

### 12.1 Keamanan

- TLS untuk seluruh komunikasi.
- Password menggunakan Argon2id atau bcrypt dengan parameter yang sesuai.
- OTP dan token disimpan dalam bentuk hash.
- Proteksi terhadap brute force, credential stuffing, CSRF, XSS, SQL injection, dan IDOR.
- Rate limit pada login, OTP, import, pembuatan attempt, dan webhook.
- Validasi kepemilikan data di server untuk setiap endpoint pengguna.
- Secret gateway dan enkripsi disimpan di secret manager, bukan source code.
- Log tidak boleh memuat password, OTP, token, raw MAC, atau isi jawaban secara tidak perlu.
- Data pembayaran tidak boleh menyimpan nomor kartu atau CVV.
- Uji keamanan minimum dilakukan sebelum rilis publik.

### 12.2 Privasi dan perangkat

- Tampilkan kebijakan privasi sebelum pengumpulan sinyal perangkat.
- Jelaskan tujuan, jenis data, masa simpan, dan hak pengguna.
- Lakukan penilaian risiko pemrosesan data, termasuk apakah data perangkat dianggap data pribadi dalam konteks layanan.
- MAC/NIC yang tersedia diproses dalam memori, dinormalisasi, lalu di-HMAC dengan kunci server. Raw nilai tidak disimpan.
- Hanya tampilkan identifier perangkat yang disamarkan kepada admin dan pengguna.
- Sediakan mekanisme permintaan akses, koreksi, penghapusan, dan pengecualian akun yang dibekukan karena sengketa.
- Tentukan retensi data sebelum produksi. Usulan: hapus sinyal perangkat setelah akun dihapus, anonimisasi riwayat ujian setelah 12 bulan, dan simpan audit keuangan sesuai ketentuan yang berlaku.
- Kebijakan privasi dan ketentuan layanan harus ditinjau oleh pihak yang kompeten sebelum rilis.

### 12.3 Kinerja

- Halaman utama dan dashboard dapat digunakan pada perangkat kelas menengah dengan koneksi 4G.
- Target p95 waktu buka halaman daftar paket ≤ 2,5 detik setelah aset dimuat.
- Target p95 simpan jawaban ≤ 1 detik pada kondisi normal.
- Import 5.000 baris selesai diproses ≤ 2 menit untuk file yang valid.
- Paginasi wajib pada daftar soal, pengguna, attempt, dan audit.

### 12.4 Keandalan

- Target uptime MVP ≥ 99,5% per bulan.
- Backup database harian dan pengujian pemulihan berkala.
- Usulan RPO ≤ 15 menit dan RTO ≤ 4 jam; perlu disesuaikan dengan biaya operasional.
- Transaksi penting bersifat atomik: reservasi kuota, pembuatan attempt, aktivasi entitlement, dan commit import.
- Webhook pembayaran harus aman terhadap duplikasi dan urutan kedatangan yang tidak teratur.
- Kegagalan layanan email tidak boleh membuat kuota Free terpakai tanpa attempt yang valid.

### 12.5 Integritas dan audit

- Setiap perubahan entitlement, reset perangkat, status pengguna, publish paket, dan import dicatat.
- Audit mencakup aktor, waktu, alasan, dan nilai sebelum/sesudah untuk field yang relevan.
- Admin Penuh tidak dapat menghapus audit log melalui aplikasi.
- Notifikasi perubahan perangkat dikirim ke email pemilik akun.

### 12.6 Aksesibilitas dan pengalaman pengguna

- Target WCAG 2.1 AA untuk alur utama.
- Kontras warna, navigasi keyboard, label form, dan pembacaan timer harus dapat digunakan tanpa mouse.
- Timer menampilkan peringatan pada 5 menit dan 1 menit terakhir.
- Status simpan jawaban terlihat jelas: menyimpan, tersimpan, gagal.
- Saat koneksi terputus, tampilkan peringatan dan coba simpan ulang tanpa membuat attempt baru.
- Semua pesan kesalahan menggunakan Bahasa Indonesia yang dapat dipahami.

### 12.7 Kompatibilitas

- Dukungan awal: dua versi terbaru Chrome, Edge, Firefox, dan Safari.
- Tampilan responsif minimum 360 px.
- Bila dibuat PWA, instalasi bersifat opsional dan tidak menjadi syarat registrasi.
- Bila platform tidak menyediakan MAC/NIC, aplikasi tetap harus dapat berjalan menggunakan device token.

---

## 13. Analitik dan Observabilitas

### 13.1 Event minimum

- `registration_started`
- `registration_completed`
- `email_verified`
- `device_bound`
- `device_switch_requested`
- `device_switch_completed`
- `free_attempt_started`
- `free_attempt_submitted`
- `paid_order_created`
- `payment_succeeded`
- `entitlement_activated`
- `paid_attempt_started`
- `paid_attempt_submitted`
- `import_uploaded`
- `import_validated`
- `import_committed`

Event tidak boleh memuat raw MAC, OTP, password, token, atau jawaban lengkap.

### 13.2 Log dan alert

- Log terstruktur dengan request ID untuk pelacakan insiden.
- Alert untuk lonjakan kegagalan login, webhook gagal, kuota negatif, attempt tanpa paket valid, dan import yang gagal berulang.
- Alert bukan berarti sistem otomatis memblokir seluruh pengguna; tindakan otomatis harus proporsional.

---

## 14. Kriteria Penerimaan End-to-End

### AC-01 — Free tepat satu kali

**Given** akun Free terverifikasi dengan kuota 1 dan belum pernah memulai attempt  
**When** pengguna memulai paket Free  
**Then** attempt dibuat dan kuota berubah menjadi terpakai  
**And** percobaan memulai attempt Free kedua ditolak.

### AC-02 — Free tepat 10 soal

**Given** paket Free aktif dan tersedia minimal 10 soal  
**When** attempt Free dibuat  
**Then** snapshot berisi tepat 10 soal unik  
**And** jumlah soal tetap 10 saat submit dan pada halaman hasil.

### AC-03 — Bank soal tidak cukup

**Given** kuota Free masih tersedia tetapi hanya ada 9 soal aktif yang memenuhi paket  
**When** pengguna menekan Mulai  
**Then** tidak ada attempt yang dibuat  
**And** kuota Free tidak berkurang  
**And** pengguna menerima pesan paket belum siap.

### AC-04 — Dua klik bersamaan

**Given** kuota Free bernilai 1  
**When** dua request mulai dikirim hampir bersamaan  
**Then** hanya satu attempt Free yang berhasil dibuat  
**And** request lain ditolak karena kuota habis.

### AC-05 — Satu perangkat aktif

**Given** akun terikat ke perangkat A  
**When** perangkat B meminta aktivasi tanpa verifikasi  
**Then** perangkat B ditolak  
**And** perangkat A tetap aktif.

### AC-06 — Peralihan perangkat

**Given** perangkat A aktif dan pengguna berhasil melewati verifikasi OTP  
**When** perangkat B disetujui sebagai perangkat baru  
**Then** perangkat A berstatus dicabut  
**And** perangkat B menjadi satu-satunya perangkat aktif  
**And** notifikasi email dan audit dibuat.

### AC-07 — MAC tidak tersedia

**Given** registrasi dilakukan dari browser yang tidak mengizinkan pembacaan MAC  
**When** pengguna menyelesaikan verifikasi  
**Then** akun tetap dapat terikat melalui device token  
**And** antarmuka tidak menampilkan error “MAC tidak ditemukan”.

### AC-08 — Import invalid

**Given** file dengan satu baris tidak memiliki `external_id`  
**When** admin melakukan dry-run dan commit  
**Then** laporan menunjuk nomor baris dan kolom wajib  
**And** tidak ada soal yang di-commit dalam mode atomik.

### AC-09 — Upsert terkontrol

**Given** `external_id` sudah ada dan admin memilih `UPSERT`  
**When** import di-commit  
**Then** versi baru dibuat bila konten berubah  
**And** attempt lama tetap membaca versi lama.

### AC-10 — Pembayaran pending

**Given** transaksi berbayar berstatus pending  
**When** pengguna membuka paket berbayar  
**Then** entitlement belum aktif  
**And** attempt berbayar tidak dapat dimulai.

### AC-11 — Webhook duplikat

**Given** webhook pembayaran valid sudah diproses  
**When** webhook yang sama dikirim ulang  
**Then** entitlement dan kuota tidak bertambah dua kali.

### AC-12 — Attempt lama setelah bank berubah

**Given** attempt Free sudah berjalan  
**When** admin mengubah atau mengarsipkan soal dalam bank  
**Then** attempt tetap menggunakan snapshot versi awal  
**And** hasil attempt tidak berubah.

### AC-13 — Entitlement kedaluwarsa

**Given** entitlement berbayar telah kedaluwarsa dan tidak ada attempt aktif  
**When** pengguna memulai attempt baru  
**Then** request ditolak  
**And** pengguna diarahkan untuk memperbarui paket.

### AC-14 — Reset perangkat oleh admin

**Given** Support mengajukan reset perangkat  
**When** Admin Penuh menyetujui dengan alasan  
**Then** binding lama dicabut  
**And** audit memuat aktor, alasan, dan waktu  
**And** pemilik akun menerima notifikasi.

---

## 15. Rencana Rilis Bertahap

Urutan ini adalah usulan. Estimasi waktu belum ditentukan karena belum ada hasil discovery teknis.

### Tahap 0 — Keputusan P0 dan desain

- Konfirmasi platform: web/PWA atau desktop.
- Konfirmasi arti registrasi MAC: sinyal tambahan atau syarat wajib.
- Tentukan harga, masa berlaku, dan kuota paket Berbayar.
- Verifikasi aturan soal/durasi/skor resmi yang akan menjadi acuan paket.
- Tentukan retensi, proses reset perangkat, dan kebijakan refund.
- Setujui template import dan skema penilaian.

**Exit:** seluruh keputusan P0 tercatat dan disetujui pemilik produk.

### Tahap 1 — Fondasi data dan import admin

- Skema database dan migrasi.
- Bank soal, versi soal, dan paket.
- Template XLSX/CSV.
- Dry-run, validasi, commit atomik, dan audit import.
- Panel admin minimum.

**Exit:** import contoh 100 soal berhasil, file invalid ditolak tanpa perubahan data, dan upsert menjaga versi historis.

### Tahap 2 — Akun, perangkat, dan Free

- Registrasi, OTP, login, reset password.
- Device token dan binding satu perangkat.
- Peralihan perangkat serta reset admin.
- Grant Free dan reservasi kuota atomik.

**Exit:** AC-01, AC-03, AC-04, AC-05, AC-06, dan AC-07 lulus.

### Tahap 3 — Simulasi dan penilaian

- Paket, attempt, snapshot, timer, autosave, submit.
- Penilaian, hasil, pembahasan, dan riwayat.
- Pemulihan sesi dan penanganan koneksi terputus.

**Exit:** AC-02 dan AC-12 lulus; attempt dapat diselesaikan dari awal hingga hasil tanpa kehilangan jawaban.

### Tahap 4 — Pembayaran dan Berbayar

- Plan, order, gateway, webhook, entitlement.
- Batas kuota dan masa berlaku.
- Rekonsiliasi dan riwayat pembayaran.

**Exit:** AC-10, AC-11, dan AC-13 lulus; transaksi duplikat tidak menggandakan akses.

### Tahap 5 — Hardening dan rilis

- Uji keamanan, privasi, performa, pemulihan backup, dan aksesibilitas.
- Uji beban kuota dan webhook.
- Uji operasional Support/Admin.
- Kebijakan privasi, ketentuan layanan, panduan operator, dan materi pemasaran yang tidak melebih-lebihkan.
- Pilot dengan data nyata yang sudah diizinkan.

**Exit:** seluruh kriteria P0 lulus, tidak ada kerentanan kritis terbuka, dan runbook operasional tersedia.

---

## 16. Keputusan Terbuka

| ID | Keputusan | Rekomendasi awal | Dampak |
|---|---|---|---|
| P0-01 | Platform MVP | Web responsif/PWA | Menentukan kemungkinan pembacaan MAC dan pengalaman offline |
| P0-02 | Status MAC address | Sinyal sekunder bila tersedia; jangan diwajibkan pada web | Mengubah klaim produk dan arsitektur perangkat |
| P0-03 | Definisi “1x coba” | Satu attempt Free seumur hidup akun, terpakai saat mulai | Menentukan grant, reset, dan konversi |
| P0-04 | Isi attempt Free | Tepat 10 soal, komposisi dikonfigurasi per paket | Menentukan blueprint soal dan penilaian |
| P0-05 | Paket Berbayar | Satu paket sederhana dengan kuota dan masa berlaku | Harga, checkout, entitlement, dan materi penjualan |
| P0-06 | Aturan skor resmi | Verifikasi ke sumber resmi terbaru sebelum publish | Template, mesin skor, dan klaim kesesuaian |
| P0-07 | Peralihan perangkat | OTP + cooldown 24 jam + batas 3 kali/30 hari | Dukungan dan potensi sengketa |
| P0-08 | Perangkat hilang | Reset manual dengan persetujuan Admin | Risiko pembajakan akun dan beban Support |
| P0-09 | Retensi data | Tetapkan sebelum produksi | Privasi, penyimpanan, dan audit |
| P0-10 | Refund dan chargeback | Tetapkan kebijakan yang jelas | Alur entitlement dan dukungan |
| P1-01 | Pemisahan peran admin | Satu Admin Penuh pada MVP, Support terbatas kemudian | Kompleksitas kontrol akses |
| P1-02 | Pembahasan Berbayar | Tampilkan penjelasan semua jawaban untuk attempt Berbayar; Free hanya kunci jawaban (lihat FREE-09/FREE-11) | Nilai produk dan konversi |

---

## 17. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| MAC tidak tersedia atau berubah | Binding gagal atau false positive | Device token sebagai identitas utama; MAC hanya sinyal tambahan; fallback dan reset |
| MAC dipalsukan | Klaim anti multi-device tidak dapat dijamin | Kombinasi sinyal, OTP, rate limit, audit, dan deteksi anomali |
| Pengguna membuat banyak email untuk Free | Penyalahgunaan kuota | Batas perangkat/IP, verifikasi email, analisis pola, dan kebijakan penggunaan wajar |
| Reset perangkat disalahgunakan | Akun dapat dipindahkan berulang | Cooldown, persetujuan Admin, alasan wajib, dan notifikasi |
| Import salah memasukkan jawaban | Skor tidak valid | Dry-run, validasi, review draft, preview, dan versioning |
| Perubahan soal merusak riwayat | Hasil lama berubah | Snapshot attempt dan versi soal immutable |
| Webhook gagal atau duplikat | Akses berbayar tidak aktif atau berlebihan | Retry, idempotensi, rekonsiliasi, dan alert |
| Race condition kuota | Free dapat dipakai lebih dari sekali | Transaksi atomik dan constraint database |
| Data perangkat bocor | Pelanggaran privasi dan kepercayaan | Minimasi data, HMAC, masking, retensi, dan audit akses |
| Aturan resmi berubah | Paket menjadi tidak relevan | Konfigurasi per paket, sumber acuan, dan versioning |
| Koneksi peserta terputus | Jawaban atau attempt hilang | Autosave server, timer server, dan pemulihan sesi |
| Operator salah memberi entitlement | Kerugian atau sengketa | Alasan wajib, audit, dan rekonsiliasi |

---

## 18. Definition of Done untuk PRD dan Rilis

### 18.1 PRD siap implementasi apabila

- Seluruh keputusan P0 sudah disetujui.
- Template import memiliki contoh valid dan invalid.
- Aturan Free, perangkat, skor, dan entitlement memiliki acceptance test yang dapat dijalankan.
- Model data dan API boundary telah disetujui.
- Kebijakan privasi dan ketentuan layanan memiliki draf yang ditinjau.
- Tidak ada klaim “tidak bisa multi-device secara mutlak” dalam dokumen atau UI.

### 18.2 Rilis MVP siap apabila

- Semua kebutuhan P0 lulus pengujian.
- AC-01 sampai AC-14 lulus.
- Import, kuota, attempt, pembayaran, dan reset perangkat memiliki audit.
- Uji pemulihan backup berhasil.
- Tidak ada kerentanan kritis terbuka.
- Admin dan Support memiliki runbook.
- Pengujian browser pada alur Free, Berbayar, peralihan perangkat, dan import telah dilakukan.
- Monitoring dan alert aktif.

---

## 19. Glosarium

| Istilah | Arti |
|---|---|
| Attempt | Satu sesi simulasi ujian yang dimulai dan dikonsumsi dari kuota |
| Bank soal | Kumpulan soal beserta versi dan metadata |
| Entitlement | Hak akses pengguna ke paket berbayar dalam periode tertentu |
| Device token | Token acak yang diterbitkan server untuk mengenali instalasi/perangkat |
| Device binding | Hubungan akun dengan perangkat yang diizinkan |
| MAC/NIC identifier | Alamat/identifier perangkat keras jaringan yang tidak selalu tersedia dan dapat berubah |
| HMAC | Hash berkunci untuk menyimpan sinyal tanpa menyimpan nilai aslinya |
| TKP | Ujian dengan beberapa tingkat jawaban dan bobot skor |
| TWK | Tes Wawasan Kebangsaan |
| TIU | Tes Intelegensia Umum |
| Idempotensi | Sifat operasi yang aman diulang tanpa menghasilkan efek ganda |
| Snapshot | Salinan keadaan soal dan aturan saat attempt dibuat |

---

## 20. Traceability terhadap Permintaan Awal

| Permintaan | Spesifikasi | Acceptance test |
|---|---|---|
| Aplikasi CAT CPNS | Bagian 4, 8, 10 | AC-02, AC-12 |
| Import soal di sisi admin | Bagian 8.3, 8.6, 9 | AC-08, AC-09 |
| Pengguna Free | Bagian 5, 6.1, 7.3 | AC-01, AC-03, AC-04 |
| Pengguna Berbayar | Bagian 6.3, 7.4 | AC-10, AC-11, AC-13 |
| Free hanya 1x coba | FREE-01 sampai FREE-03 | AC-01, AC-04 |
| Free hanya 10 soal | FREE-04 dan FREE-06 | AC-02, AC-03 |
| Registrasi email | Bagian 7.1, 8.1 | Verifikasi OTP dan email unik |
| Registrasi MAC address | Bagian 1, 6.2, 12.2 | AC-05, AC-06, AC-07 |
| Mencegah multi-device | Satu akun, satu perangkat aktif; bukan jaminan absolut | AC-05, AC-06, AC-14 |
