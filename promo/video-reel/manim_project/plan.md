# CAT CPNS Promo Video - Manim Animation Plan

## Narrative Arc
**Hook → Proof → Access → Action** (15-18 detik total)

| Scene | Durasi | Visual Concept | Narasi (Ardi) |
|-------|--------|----------------|---------------|
| 1 | 3.5s | Teks ketik (typewriter) + garis bawah merayap | "Tidak ada aplikasi yang bisa janjiin kamu lolos CPNS. Yang bisa kami janjikan: latihannya tidak bohong." |
| 2 | 5.5s | Angka count-up 400→400→200, icon timer putar, card flip | "Seribu soal HOTS. 400 TWK, 400 TIU, 200 TKP. Timer jalan. Waktu habis, soal terkirim otomatis. Sama seperti hari H." |
| 3 | 4.0s | Tombol "Mulai Trial" bounce, progress ring 10/10 | "Trial 10 soal gratis. Cek levelmu sekarang, sebelum keluar uang." |
| 4 | 3.5s | CTA scale-up, logo pulse, share icon animate | "Coba trial gratisnya. Link di bio. Simpan. Kirim ke teman satu angkatan." |

## Visual Language
- **Background**: Navy #0B1220 (consistent all scenes)
- **Primary**: Amber #F5B841 (numbers, highlights, CTAs)
- **Secondary**: Muted teal #3AAFA9 (supporting elements)
- **Text**: Off-white #F4F6FB
- **Font**: Monospace (JetBrains Mono / Menlo) — all text
- **Opacity layering**: Primary 1.0, Secondary 0.6, Structural 0.15

## Animation Patterns
- Scene 1: `AddTextLetterByLetter` (typewriter) + `Create` underline
- Scene 2: `CountUp` numbers (ValueTracker), `Rotating` timer icon, `Flip` cards TWK/TIU/TKP
- Scene 3: `GrowFromCenter` button, `Circle` progress ring animate
- Scene 4: `ScaleInOut` pulse on logo, `Wiggle` share icon
- Transitions: `CrossFade` between scenes (handled in ffmpeg stitch)

## Audio
- Ardi voiceover (pre-recorded edge-tts id-ID-ArdiNeural rate -10%)
- Subtle ambient hum (80Hz sine, -35dB) under all scenes
- Sync: each scene render includes subcaption timestamps for alignment