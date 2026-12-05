// Aset modul belajar disimpan sebagai teks di modul server, bukan file di `public/`.
// Tujuannya: tidak ada URL statis yang bisa diunduh langsung; gambar hanya keluar
// lewat /api/materi/aset/[berkas] yang memeriksa sesi + akses berbayar dan
// mengirim header inline (bukan attachment).

const POLA_FIGURAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" role="img" aria-label="Pola figural: kotak berisi satu, dua, tiga titik">
  <defs>
    <style>
      .kotak{fill:#fafaf9;stroke:#57534e;stroke-width:2;rx:10}
      .titik{fill:#0f766e}
      .tanya{fill:#a8a29e;font:700 34px sans-serif;text-anchor:middle}
    </style>
  </defs>
  <rect class="kotak" x="20" y="50" width="100" height="100" rx="10"/>
  <circle class="titik" cx="70" cy="100" r="9"/>
  <path d="M140 100h40" stroke="#78716c" stroke-width="3" marker-end="url(#a)"/>
  <rect class="kotak" x="200" y="50" width="100" height="100" rx="10"/>
  <circle class="titik" cx="235" cy="100" r="9"/>
  <circle class="titik" cx="265" cy="100" r="9"/>
  <path d="M320 100h40" stroke="#78716c" stroke-width="3" marker-end="url(#a)"/>
  <rect class="kotak" x="380" y="50" width="100" height="100" rx="10"/>
  <circle class="titik" cx="415" cy="100" r="9"/>
  <circle class="titik" cx="440" cy="100" r="9"/>
  <circle class="titik" cx="465" cy="100" r="9"/>
  <path d="M500 100h30" stroke="#78716c" stroke-width="3" marker-end="url(#a)"/>
  <rect class="kotak" x="550" y="50" width="80" height="100" rx="10" stroke-dasharray="6 6"/>
  <text class="tanya" x="590" y="113">?</text>
  <defs>
    <marker id="a" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
      <path d="M0 0l6 3-6 3z" fill="#78716c"/>
    </marker>
  </defs>
</svg>`

export const MATERI_ASET: Record<string, { tipe: string; isi: string }> = {
  'pola-figural.svg': { tipe: 'image/svg+xml', isi: POLA_FIGURAL },
}
