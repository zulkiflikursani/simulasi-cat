# Instruksi Proyek — CAT CPNS (`cpns-app`)

Dokumen ini menggabungkan aturan proyek (`/.hermes/rules.md`), konteks teknis, dan
sepuluh skill kerja di `/.hermes/skills/`. Bila terjadi konflik, urutan prioritasnya:
**dokumen PRD → aturan proyek → skill**.

## 1. Konteks produk

- Aplikasi latihan CAT CPNS: bank soal, simulasi ujian, penilaian otomatis, riwayat hasil.
- Dokumen acuan: `docs/PRD-CAT-CPNS.md`, `docs/BANK-SOAL-1000-HOTS-SPEC.md`,
  `docs/FAST-TRACK-HOTS-CPNS.md`.
- Stack: Next.js 15 App Router, TypeScript, Tailwind, Prisma + MySQL, bcrypt, csv-parse.
- Bahasa antarmuka: Bahasa Indonesia.

## 2. Perintah penting

```bash
npx tsc --noEmit                      # typecheck
npx prisma validate                   # validasi skema
npx prisma generate                   # client Prisma
npx prisma migrate dev --name <nama>  # migrasi (butuh DATABASE_URL aktif)
node scripts/validate-bank-soal.js    # validasi bank soal
python3 scripts/generate-bank-soal.py # regenerasi 1.000 record + SVG figural
python3 scripts/export-bank.py        # import-staging.csv + answer-audit.csv
```

## 3. Aturan wajib (dari `.hermes/rules.md`)

- Siklus kerja: PLANNER → EDITOR → REVIEWER. Jangan berhenti sebelum verifikasi lulus.
- Skema database hanya lewat `prisma/schema.prisma` + migrasi.
- Soal yang sudah dipakai attempt tidak diubah di tempat: buat `QuestionVersion` baru.
- Raw MAC address dilarang disimpan; hanya `hmac_value` di `DeviceSignalHash`.
- Tabel audit (`AuditLog`, `DeviceEvent`) bersifat append-only.
- Tidak ada secret di source code.

## 4. Aturan produk yang tidak boleh dilanggar

- FREE-01..11: satu attempt Free seumur hidup, tepat 10 soal, kuota dipesan atomik,
  refresh tidak membuat attempt baru, peserta Free hanya menerima kunci jawaban
  (tanpa `explanation`/`fast_track`).
- DEV-01..12: satu perangkat `ACTIVE` per akun; peralihan lewat verifikasi OTP;
  perangkat menolak attempt bila tidak aktif.
- EXAM-*: snapshot soal, timer server, autosave, auto-submit, kepemilikan attempt.
- Q-*: import dengan dry-run, validasi per baris, commit atomik, idempotensi.

## 5. Skill tersedia

Gunakan sesuai kebutuhan; detail di `.hermes/skills/README.md`.

| Skill | Kapan |
|---|---|
| `ponytail` | Semua perubahan kode (diff minimal) |
| `anti-slop` | Menulis/meninjau TS/JS |
| `taste-skill` | Arah visual dan konsistensi UI |
| `web-design-guidelines` | Form, navigasi, aksesibilitas |
| `humanizer` | Docs, copy, pesan error |
| `grill-me` | Permintaan ambigu atau berisiko |
| `superpowers` | Fitur/perbaikan berlapis |
| `webapp-testing` | Verifikasi alur di browser |
| `trail-of-bits` | Auth, kuota, import, pembayaran |
| `caveman` | Kerja batch, hemat langkah |

Gabungan yang sering dipakai:

- Bug kecil: `ponytail` + `anti-slop` + typecheck.
- Fitur baru: `grill-me` (bila ambigu) → `superpowers` → `trail-of-bits` bila menyentuh aturan produk.
- Perubahan UI: `taste-skill` + `web-design-guidelines` + `humanizer` untuk teks.
- Audit sebelum rilis: `trail-of-bits` + `webapp-testing`.

## 6. Struktur proyek

```
app/            halaman + API route (App Router)
lib/            auth, helper klien/server
prisma/         schema, migrasi, seed
bank-soal/      gen/ (1.000 JSON), manifest, hasil export
assets/figural/ 60 SVG soal figural
scripts/        generator, validator, export bank soal
docs/           PRD, spesifikasi bank soal, fast track
.hermes/        rules.md + skills/
```
