# Aset Gambar Soal Figural

Tempat menyimpan gambar untuk soal TIU-FIGURAL dan aset visual lainnya.

## Aturan (sesuai BANK-SOAL-1000-HOTS-SPEC.md bab 4.3 catatan)

1. Setiap soal figural wajib memiliki:
   - file gambar sumber di folder ini,
   - `image_url` pada `QuestionVersion` di database,
   - `image_alt_text` (deskripsi aksesibilitas),
   - pemeriksaan orientasi dan transformasi visual.

2. Penamaan file disarankan: `<external_id>-<urutan>.png` atau `.jpg`/.svg.
   Contoh: `CPNS-HOTS-TIU-FIGURAL-0001-1.png`

3. Jangan menyimpan jawaban dalam nama file atau metadata gambar.

## PDS (Penyimpanan Data Sumber) untuk gambar:

- Development: `assets/figural/` (lokal)
- Production: **Cloudflare R2** (CDN gratis tier: 10 GB storage, 1 juta baca/bulan, tanpa biaya egress)
  - URL format: `https://<account-id>.r2.cloudflarestorage.com/<bucket>/<file>`
  - Kredensial: simpan di Hermes Vault / env, jangan hardcode di source

## Contoh entri database (QuestionVersion via Prisma)

```json
{
  "image_url": "https://[REDACTED].r2.cloudflarestorage.com/bucket/CPNS-HOTS-TIU-FIGURAL-0001-1.png",
  "image_alt_text": "Empat pola bangun datar dengan titik berwarna merah berputar searah jarum jam 90 derajat per langkah."
}
```