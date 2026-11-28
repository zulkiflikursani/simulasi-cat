/**
 * Penghasil gambar soal + gambar per opsi untuk soal figural FR (analogi & klasifikasi).
 *
 * Pendekatan: tiap soal digambarkan dari "scene descriptor" konkret, bukan dari
 * teks opsi pendek. Jadi benar-benar ada gambar berbeda per opsi (skenario A..E
 * yang bervariasi pada elemen yang diujikan).
 *
 * Hasil berkas:
 *   - assets/figural-fr/FR-ANA-001.svg .. FR-ANA-020.svg      (stem analogi)
 *   - assets/figural-fr/FR-ANA-001-A.svg .. -E.svg            (opsi analogi)
 *   - assets/figural-fr/FR-KLS-001.svg .. FR-KLS-020.svg      (stem klasifikasi)
 *   - assets/figural-fr/FR-KLS-001-A.svg .. -E.svg            (opsi klasifikasi)
 *   lalu copy ke public/assets/figural-fr/.
 *
 * Jalankan: node --env-file=.env scripts/build-fr-figural.mjs
 * Catatan: soal/class bagus dipilih sedemikian hingga skenario tersebut unik per
 * subtesis (ketidak-samaan berada di objek ber-beda-satulan).
 */
import fs from 'node:fs'
import path from 'node:path'

const ASSETS_DIR = path.join(process.cwd(), 'assets', 'figural-fr')
const PUBLIC_DIR = path.join(process.cwd(), 'public', 'assets', 'figural-fr')
const LABELS = ['A', 'B', 'C', 'D', 'E']
const SEED = 20240901

// ---------------------------------------------------------------------------
// basic SVG primitive
// ---------------------------------------------------------------------------

const SVG_COMMON = (viewBox, w, h) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#ffffff"/>`

const PANEL_W = 70
const PANEL_H = 70

/** Panel putih bertсылки kotak, posisi relatif internal. */
function panelBody(inner, withRect = true) {
  const rect = withRect
    ? `<rect x="0" y="0" width="${PANEL_W}" height="${PANEL_H}" rx="8" fill="#f5f5f4" stroke="#a8a29e"/>`
    : ''
  return rect + inner
}

/** Translate ke posisi panel dalam gambar stem. */
function translate(x, y, inner) {
  return `<g transform="translate(${x},${y})">${inner}</g>`
}

/** Warna topik. */
const COLOR_TEAL = '#0f766e'
const COLOR_AMBER = '#b45309'
const COLOR_PURPLE = '#4338ca'
const COLOR_STROKE = '#a8a29e'

// ---------------------------------------------------------------------------
// shape primitives (monotone teal/amber base; but distractor families may
// introduce amber fill to vary color relationship).
// ---------------------------------------------------------------------------

/** Bangun beraturan dengan N sisi, pusat (cx, cy), jari-jari r, fill color. */
function regularPolygon(sides, cx, cy, r, fill, rotDeg = -90) {
  const pts = Array.from({ length: sides }, (_, i) => {
    const a = ((rotDeg + (i * 360) / sides) * Math.PI) / 180
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  })
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`
}

/** Bentuk dasar "outer" — persegi, segitiga, lingkaran, segilima, segienam. */
function outerShape(nSides, cx, cy, fill) {
  if (nSides === 4) return `<rect x="${cx - 20}" y="${cy - 20}" width="40" height="40" rx="3" fill="${fill}"/>`
  if (nSides === 3) return regularPolygon(3, cx, cy, 25, fill, -90)
  if (nSides === 5) return regularPolygon(5, cx, cy, 22, fill, -90)
  if (nSides === 6) return regularPolygon(6, cx, cy, 21, fill, -90)
  // nSides === 0 => no outer shape
  return ''
}

/** Bentuk dalam (inner) — lingkaran atau bangun kecil berpusat. */
function innerShape(kind, cx, cy, fill, size = 9) {
  if (!kind || kind === 'none') return ''
  if (kind === 'circle') return `<circle cx="${cx}" cy="${cy}" r="${size}" fill="${fill}"/>`
  if (kind === 'triangle') return regularPolygon(3, cx, cy, size, fill, -90)
  if (kind === 'square') return `<rect x="${cx - size}" y="${cy - size}" width="${2 * size}" height="${2 * size}" rx="2" fill="${fill}"/>`
  if (kind === 'diamond') return `<polygon points="${cx},${cy - size} ${cx + size},${cy} ${cx},${cy + size} ${cx - size},${cy}" fill="${fill}"/>`
  return ''
}

/** Titik-titik kecil di 4 sudut panel (hitung 0..4). */
function cornerDots(n, fill = COLOR_PURPLE) {
  const positions = [
    [7, 7],
    [63, 7],
    [63, 63],
    [7, 63],
  ]
  const out = []
  for (let i = 0; i < Math.min(4, Math.max(0, n)); i++) {
    const [x, y] = positions[i]
    out.push(`<circle cx="${x}" cy="${y}" r="4" fill="${fill}"/>`)
  }
  return out.join('')
}

/** Garis diagonal melintang. */
function diagonalLine(color = COLOR_STROKE) {
  return `<line x1="7" y1="63" x2="63" y2="7" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`
}

/** Garis vertikal tengah. */
function verticalLine(color = COLOR_STROKE) {
  return `<line x1="35" y1="7" x2="35" y2="63" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`
}

// ---------------------------------------------------------------------------
// Scene descriptor — satu gambar panel (tanpa keterangan).
// ---------------------------------------------------------------------------
/**
 * field:
 *   outer     : 3|4|5|6|0  (0 = tidak ada)
 *   outer_fill: COLOR_TEAL | COLOR_AMBER (kosongkan = default teal)
 *   inner     : 'none'|'circle'|'triangle'|'square'|'diamond'
 *   inner_color: (kosong = inner fill dari outer warna; bisa beda)
 *   dots      : 0..4
 *   dots_fill : (kosongkan = default ungu)
 *   diagLine  : false | true
 *   vertLine  : false | true
 */
function sceneBody(sc) {
  const line = sc.diagLine
    ? diagonalLine(COLOR_STROKE)
    : sc.vertLine
      ? verticalLine(COLOR_STROKE)
      : ''
  const outerFill = sc.outer_fill || COLOR_TEAL
  const innerFill = sc.inner_color || (sc.outer === 0 ? COLOR_TEAL : sc.outer_fill || COLOR_TEAL)
  const ov = outerShape(sc.outer, 35, 35, outerFill)
  const nin = innerShape(sc.inner, 35, 35, innerFill)
  const dots = cornerDots(sc.dots, sc.dots_fill)
  return [ov, nin, dots, line].filter(Boolean).join('')
}

function scenePanel(sc, withRect = true) {
  return panelBody(sceneBody(sc), withRect)
}

function sceneSvg(sc) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="110" viewBox="0 0 110 110"><rect width="110" height="110" fill="#ffffff"/><g transform="translate(20,20)">${scenePanel(sc)}</g></svg>`
}

function panelImageX(i) {
  return 20 + i * 90
}

// ---------------------------------------------------------------------------
// stem gambar
// ---------------------------------------------------------------------------

/** Stem analogi: 4 panel berjejer, dengan tanda ":" di antara pasangan. */
function stemSvgAnalogi(sc1, sc2, sc3) {
  const panels = [
    translate(panelImageX(0), 20, scenePanel(sc1)),
    translate(panelImageX(1), 20, scenePanel(sc2) + '<text x="62" y="58" font-size="9" font-family="sans-serif" fill="#57534e" text-anchor="end">:</text>'),
    '<text x="195" y="58" font-size="20" font-family="sans-serif" fill="#57534e" text-anchor="middle">::</text>',
    translate(panelImageX(2), 20, scenePanel(sc3)),
    '<text x="285" y="58" font-size="9" font-family="sans-serif" fill="#57534e" text-anchor="end">:</text>',
    translate(panelImageX(3), 20,
      `<rect x="0" y="0" width="${PANEL_W}" height="${PANEL_H}" rx="8" fill="none" stroke="#a8a29e" stroke-dasharray="4 3"/><text x="35" y="44" font-size="26" font-family="sans-serif" text-anchor="middle" fill="#78716c">?</text>`),
  ].join('')
  const w = panelImageX(3) + PANEL_W + 20
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="110" viewBox="0 0 ${w} 110"><rect width="${w}" height="110" fill="#ffffff"/>${panels}</svg>`
}

/** Stem klasifikasi: 5 panel berlabel A..E dengan kotak skalar putih di bawah. */
function stemSvgKlasifikasi(scenes) {
  const panels = scenes.map((sc, i) => translate(panelImageX(i), 20, scenePanel(sc)))
  const labels = ['A', 'B', 'C', 'D', 'E']
  const labelLayers = labels.map((lab, i) => {
    const cx = panelImageX(i) + PANEL_W / 2
    return translate(panelImageX(i), 98,
      `<text x="${cx}" y="0" font-size="16" font-family="sans-serif" font-weight="600" text-anchor="middle" fill="#57534e">${lab}</text>`)
  }).join('')
  const w = panelImageX(4) + PANEL_W + 20
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="140" viewBox="0 0 ${w} 140"><rect width="${w}" height="140" fill="#ffffff"/>${panels}${labelLayers}</svg>`
}

// ---------------------------------------------------------------------------
// definisi skenario unik per soal
// ---------------------------------------------------------------------------

/** Bangun beraturan dasar teal; "biasa" — bikin cermin kelas kontras. */
const BASE_SCENES = [
  { outer: 3, outer_fill: COLOR_TEAL, inner: 'circle', inner_color: COLOR_AMBER, dots: 2, diagLine: false },
  { outer: 4, outer_fill: COLOR_TEAL, inner: 'square', inner_color: COLOR_AMBER, dots: 1, diagLine: false, vertLine: false },
  { outer: 5, outer_fill: COLOR_TEAL, inner: 'diamond', inner_color: COLOR_AMBER, dots: 3, diagLine: false },
  { outer: 6, outer_fill: COLOR_TEAL, inner: 'circle', inner_color: COLOR_AMBER, dots: 4, diagLine: false },
  { outer: 3, outer_fill: COLOR_TEAL, inner: 'triangle', inner_color: COLOR_AMBER, dots: 0, diagLine: false },
  { outer: 4, outer_fill: COLOR_TEAL, inner: 'triangle', inner_color: COLOR_AMBER, dots: 2, diagLine: false, vertLine: true },
  { outer: 5, outer_fill: COLOR_TEAL, inner: 'circle', inner_color: COLOR_AMBER, dots: 1, diagLine: true },
  { outer: 6, outer_fill: COLOR_TEAL, inner: 'square', inner_color: COLOR_AMBER, dots: 3, diagLine: false, vertLine: true },
  { outer: 3, outer_fill: COLOR_AMBER, inner: 'circle', dots: 2, diagLine: false, vertLine: false },
  { outer: 4, outer_fill: COLOR_AMBER, inner: 'diamond', inner_color: COLOR_TEAL, dots: 4, diagLine: true },
  { outer: 5, outer_fill: COLOR_AMBER, inner: 'square', inner_color: COLOR_TEAL, dots: 1, diagLine: false },
  { outer: 6, outer_fill: COLOR_AMBER, inner: 'triangle', inner_color: COLOR_TEAL, dots: 3, diagLine: true, vertLine: true },
  { outer: 0, inner: 'circle', inner_color: COLOR_TEAL, dots: 2, diagLine: false, vertLine: true },
  { outer: 0, inner: 'triangle', inner_color: COLOR_AMBER, dots: 4, diagLine: true },
  { outer: 0, inner: 'square', inner_color: COLOR_TEAL, dots: 1, diagLine: false, vertLine: true },
  { outer: 0, inner: 'diamond', inner_color: COLOR_AMBER, dots: 3, diagLine: true },
  { outer: 3, outer_fill: COLOR_TEAL, inner: 'circle', inner_color: COLOR_TEAL, dots: 0, diagLine: false, vertLine: true },
  { outer: 4, outer_fill: COLOR_TEAL, inner: 'square', inner_color: COLOR_TEAL, dots: 2, diagLine: true },
  { outer: 5, outer_fill: COLOR_TEAL, inner: 'diamond', inner_color: COLOR_TEAL, dots: 4, diagLine: false },
  { outer: 6, outer_fill: COLOR_TEAL, inner: 'triangle', inner_color: COLOR_TEAL, dots: 1, diagLine: true, vertLine: true },
]

/**
 * RULES (analogi) — transformasi yang bisa diaplikasikan ke scene.
 * Nama deskriptif digunakan untuk penjelasan.
 */
const RULES = [
  {
    id: 'outerSides+1',
    label: 'bangun luar bertambah satu sisi',
    apply(sc) {
      if (sc.outer === 6 || sc.outer === 0) return null
      return { ...sc, outer: sc.outer + 1 }
    },
    invert(sc) {
      if (sc.outer === 3 || sc.outer === 0) return null
      return { ...sc, outer: sc.outer - 1 }
    },
  },
  {
    id: 'outerSides-1',
    label: 'bangun luar berkurang satu sisi',
    apply(sc) {
      if (sc.outer <= 3 || sc.outer === 0) return null
      return { ...sc, outer: sc.outer - 1 }
    },
    invert(sc) {
      if (sc.outer <= 0 || sc.outer >= 6) return null
      return { ...sc, outer: sc.outer + 1 }
    },
  },
  { id: 'dots+1', label: 'jumlah titik bertambah satu', apply(sc) { if (sc.dots >= 4) return null; return { ...sc, dots: sc.dots + 1 } }, invert(sc) { return { ...sc, dots: sc.dots - 1 } } },
  { id: 'dots-1', label: 'jumlah titik berkurang satu', apply(sc) { if (sc.dots <= 0) return null; return { ...sc, dots: sc.dots - 1 } }, invert(sc) { if (sc.dots >= 5) return null; return { ...sc, dots: sc.dots + 1 } } },
  { id: 'colorSwap', label: 'warna outer dan inner tertukar', apply(sc) { return { ...sc, outer_fill: sc.inner_color || COLOR_TEAL, inner_color: sc.outer_fill || COLOR_TEAL } }, invert(sc) { return { ...sc, outer_fill: sc.inner_color || COLOR_TEAL, inner_color: sc.outer_fill || COLOR_TEAL } } },
  { id: 'addDiagLine', label: 'garis diagonal ditambahkan', apply(sc) { if (sc.diagLine) return null; return { ...sc, diagLine: true } }, invert(sc) { if (!sc.diagLine) return null; return { ...sc, diagLine: false } } },
  { id: 'removeDiagLine', label: 'garis diagonal dihilangkan', apply(sc) { if (!sc.diagLine) return null; return { ...sc, diagLine: false } }, invert(sc) { if (sc.diagLine) return null; return { ...sc, diagLine: true } } },
  {
    id: 'innerToCircle',
    label: 'bentuk dalam menjadi lingkaran',
    apply(sc) { if (sc.inner === 'circle') return null; return { ...sc, inner: 'circle', inner_color: sc.inner_color || COLOR_TEAL } },
    invert(sc) { if (sc.inner === 'circle') return null; return { ...sc, inner: 'square' } },
  },
  {
    id: 'squareToTriangle',
    label: 'bentuk dalam berubah dari persegi menjadi segitiga',
    apply(sc) { if (sc.inner !== 'square') return null; return { ...sc, inner: 'triangle', inner_color: sc.inner_color || COLOR_TEAL } },
    invert(sc) { if (sc.inner !== 'triangle') return null; return { ...sc, inner: 'square' } },
  },
]

// families yang boleh diaplikasikan bergantian: aturan yang "safe" untuk bikin corong distractor.
const FRAG = [
  { id: 'rotNetral', label: 'rotasi 90° searah jarum jam per langkah' },
  { id: 'rotBalik', label: 'rotasi 90° berlawanan arah jarum jam' },
  { id: 'cerminVertikal', label: 'pencerminan vertikal (tegak)' },
]

/**
 * RULES klasifikasi — bedakan antara dua kelas:
 *   - diagram (Figural bukan garis/warna tertentu)
 */
const KLS_RULES = [
  { id: 'outerSides-classify', label: 'bangun luar bukan segi empat' },
  { id: 'innerNotCircle', label: 'bentuk dalam bukan lingkaran' },
  { id: 'dots-not3', label: 'jumlah titik berbeda (bukan 3)' },
  { id: 'hasDiagLine', label: 'ada garis diagonal (sementara yang lain tidak)' },
  { id: 'noLine', label: 'tidak ada garis penghubung' },
  { id: 'outerColorNotTeal', label: 'warna outer bukan teal' },
  { id: 'innerNotDiamond', label: 'bentuk dalam bukan belah ketupat (diamond)' },
  { id: 'dotsNot4', label: 'jumlah titik bukan 4' },
  { id: 'outerNotTriangle', label: 'bangun luar bukan segitiga' },
  { id: 'innerNotTriangle', label: 'bentuk dalam bukan segitiga' },
]

// ---------------------------------------------------------------------------
// builder untuk satu soal analogi
// ---------------------------------------------------------------------------

function buildAnalogi(i, baseA, baseB, baseC, ruleIdx, scenePool) {
  const rule = RULES[ruleIdx % RULES.length]

  const sc1 = baseA
  const sc2 = rule.apply(sc1)
  const sc3 = baseC

  // jawaban benar = apply rule ke sc3.
  const correct = rule.apply(sc3)
  if (!correct) throw new Error(`tidak bisa apply rule ${rule.id} ke baseC pada soal ${i}`)

  // distractor = kumpulan skenario lain yang "tampak mirip" tapi salah.
  // sertakan: skenario asli sc3 (tidak berubah), apply rule lain ke sc3,
  // serta variasi warna/dots acak tapi tetap 5 total.
  const distractorCandidates = [
    { type: 'unchanged', scene: sc3 },
    { type: 'rule', rule: RULES[(ruleIdx + 1) % RULES.length], scene: ruleInvert(sc3, RULES[(ruleIdx + 1) % RULES.length]) },
    { type: 'rule', rule: RULES[(ruleIdx + 2) % RULES.length], scene: ruleInvert(sc3, RULES[(ruleIdx + 2) % RULES.length]) },
    { type: 'rule', rule: RULES[(ruleIdx + 3) % RULES.length], scene: ruleInvert(sc3, RULES[(ruleIdx + 3) % RULES.length]) },
    { type: 'colorSwap', scene: { ...sc3, outer_fill: sc3.inner_color || COLOR_TEAL, inner_color: sc3.outer_fill || COLOR_TEAL } },
    { type: 'dotsFlip', scene: { ...sc3, dots: sc3.dots === 0 ? 2 : Math.abs(sc3.dots - 2) } },
  ].filter(Boolean)

  // pilih 4 distractor unik (tidak identik dengan correct atau antar).
  const chosen = new Set()
  chosen.add(jsonScene(correct))
  const distractors = []
  for (const c of distractorCandidates) {
    if (!c || c.scene == null) continue
    const j = jsonScene(c.scene)
    if (chosen.has(j)) continue
    // pastikan berbeda dari correct dan dari distractor yang sudah dipilih.
    if (sceneEqual(c.scene, correct)) continue
    chosen.add(j)
    distractors.push(c.scene)
    if (distractors.length === 4) break
  }

  // jika kurang, tambahkan variasi dari base pool.
  if (distractors.length < 4) {
    for (const sp of scenePool) {
      if (distractors.length === 4) break
      const j = jsonScene(sp.sc)
      if (chosen.has(j)) continue
      if (sceneEqual(sp.sc, correct)) continue
      chosen.add(j)
      distractors.push(sp.sc)
    }
  }

  if (distractors.length !== 4) throw new Error(`gagal cari 4 distractor unik untuk soal ${i}`)

  // urutkan 5 opsi (teknik: gabung, campur deterministik, label A..E).
  const all5 = [correct, ...distractors]
  const permuted = permuteLR(all5, 5 * SEED + i * 3 + ruleIdx)
  const keyMap = {}
  permuted.forEach((s, idx) => {
    keyMap[LABELS[idx]] = s
  })

  const correctLabel = Object.entries(keyMap).find(([, s]) => sceneEqual(s, correct))[0]

  const stem = stemSvgAnalogi(sc1, sc2, sc3)
  const optionSvgs = LABELS.map(label => sceneSvg(keyMap[label]))

  // penjelasan singkat.
  const explanation =
    `Pada pasangan pertama, hubungan ${rule.label}. Terapkan hubungan yang sama pada gambar ketiga. Gambar yang tepat adalah ${correctLabel} (${describeScene(correct)}).`

  const optionTexts = LABELS
    .map(l => `Gambar ${l}`)
    .reduce((o, l, i) => { o[l] = `Gambar ${l}`; return o }, {})

  // verifier: option images path.
  return {
    stem,
    optionSvgs,
    optionTexts,
    correctLabel,
    explanation,
    distractorsCount: distractors.length,
  }
}

// helper: apply rule terbalik (invert) jika memungkinkan, fallback apply yang sama.
function ruleInvert(sc, rule) {
  if (rule.invert) {
    const inv = rule.invert(sc)
    if (inv) return inv
  }
  const app = rule.apply(sc)
  return app
}

// hash scene sederhana: sertakan semua field.
function jsonScene(sc) {
  return JSON.stringify(sc, (_, v) => (typeof v === 'string' ? v : v))
}

function sceneEqual(a, b) {
  return jsonScene(a) === jsonScene(b)
}

function describeScene(sc) {
  const outerName = ['', 'segitiga', 'persegi', 'segitiga', 'segitiga', 'segi lima', 'segi enam'][sc.outer] || 'tanpa bangun luar'
  const innerName = { circle: 'lingkaran', triangle: 'segitiga', square: 'persegi', diamond: 'belah ketupat', none: 'tanpa' }[sc.inner] || 'tanpa'
  const dotDesc = sc.dots > 0 ? `titik sebanyak ${sc.dots}` : 'tanpa titik'
  const lineDesc = sc.diagLine ? 'dengan diagonal' : sc.vertLine ? 'dengan garis vertikal' : 'tanpa garis'
  return `${outerName} berisi ${innerName}, ${dotDesc}, ${lineDesc}`
}

function permuteLR(arr, seed) {
  let state = seed
  const res = [...arr]
  for (let i = res.length - 1; i > 0; i--) {
    state = (state * 1103515245 + 12345) & 0x7fffffff
    const j = state % (i + 1)
    ;[res[i], res[j]] = [res[i], res[j]]
  }
  return res
}

// ===========================================================================
// SOAL KLASIFIKASI
// ===========================================================================

/**
 * Klasifikasi: 5 panel, satu berbeda dari ke-4 lainnya.
 * Cara kerja: pilih "kelas mayoritas" (skenario umum) dan "kelas minoritas" (skenario beda).
 * 4 panel = mayoritas, 1 panel = minoritas. Urutkan sembarang.
 */
function buildKlasifikasi(i, baseMajor, baseMinor, ruleIdx) {
  const rule = KLS_RULES[ruleIdx % KLS_RULES.length]

  // mesti pastikan beda Nyata. Jika kedua scene sama, skip baseMinor pool.
  let maj = baseMajor
  let minr = baseMinor

  // jamin minoritas berbeda signifikan dari mayoritas (bukan cuma 1 field minor).
  // gunakan "rule" sebagai ciri — bedakan field yang relevan.
  if (sceneEqual(maj, minr)) {
    // pilih kembali dari base pool yang berbeda.
    minr = findDifferentMinor(maj, baseMinor, rule)
  }

  // pastikan benar-benar beda per keluarga aturan.
  // (sederhana: kelompok mayoritas = 4 × scenario X; minor = 1 × Y)
  const majority = maj
  const minority = minr

  // urutkan 5 panel = 4 mayorit + 1 minor, campur.
  const fiveScenes = Array(5).fill(null).map((_, idx) => (idx === 0 ? minority : majority))
  const permuted = permuteLR(fiveScenes, 7 * SEED + i * 17 + ruleIdx)
  const minorityLabel = LABELS[permuted.indexOf(minority)]

  // rasio: 4 mayorit + 1 minor, urutan A..E.
  const optionTexts = LABELS
    .map(l => `Gambar ${l}`)
    .reduce((o, l) => { o[l] = `Gambar ${l}`; return o }, {})

  // minor berbeda: "Gambar X tidak sekelompok" / "Gambar X yang berbeda".
  const explanation =
    `Empat gambar memiliki ${describeScene(majority)} yang serupa, sedangkan gambar ${minorityLabel} berbeda karena ${describeSceneDiff(minority, majority)}.`

  const stem = stemSvgKlasifikasi(permuted)
  const optionSvgs = permuted.map(sc => sceneSvg(sc))

  return {
    stem,
    optionSvgs,
    optionTexts,
    correctLabel: minorityLabel,
    explanation,
  }
}

function findDifferentMinor(maj, pool, rule) {
  for (const entry of pool) {
    if (!entry || entry.sc == null) continue
    if (sceneEqual(entry.sc, maj)) continue
    // bedanya minimal 2 field berbeda.
    if (countDiff(maj, entry.sc) >= 2) return entry.sc
  }
  // fallback: modifikasi maj.
  const fallback = { ...maj, dots: maj.dots === 4 ? 1 : maj.dots + 1 }
  if (fallback.dots === maj.dots) return { ...maj, outer: maj.outer === 6 ? 3 : maj.outer + 1 }
  return fallback
}

function countDiff(a, b) {
  let d = 0
  const keys = ['outer', 'outer_fill', 'inner', 'inner_color', 'dots', 'diagLine', 'vertLine']
  for (const k of keys) {
    if (a[k] !== b[k]) d++
  }
  return d
}

function describeSceneDiff(minor, majority) {
  // bedakan field yang "neon".
  const diffs = []
  if (minor.outer !== majority.outer) diffs.push(`bangun luarnya ${outerName(minor.outer)} bukan ${outerName(majority.outer)}`)
  if (minor.inner !== majority.inner) diffs.push(`bentuk dalamnya ${innerName(minor.inner)} bukan ${innerName(majority.inner)}`)
  if (minor.dots !== majority.dots) diffs.push(`jumlah titiknya ${minor.dots} bukan ${majority.dots}`)
  if (minor.diagLine !== majority.diagLine) diffs.push(minor.diagLine ? 'memiliki garis diagonal' : 'tidak memiliki garis diagonal')
  if (minor.vertLine !== majority.vertLine) diffs.push(minor.vertLine ? 'memiliki garis vertikal' : 'tidak memiliki garis vertikal')
  if (minor.outer_fill !== majority.outer_fill) diffs.push(`warna luarnya ${minor.outer_fill === COLOR_TEAL ? 'teal' : 'amber'} bukan ${majority.outer_fill === COLOR_TEAL ? 'teal' : 'amber'}`)
  return diffs.length ? diffs[0] : 'tidak memiliki fitur yang sama'
}

function outerName(n) { return ['', 'segitiga', 'persegi', 'segitiga', 'segi lima', 'segi enam'][n] || 'tanpa bangun luar' }
function innerName(k) { return { circle: 'lingkaran', triangle: 'segitiga', square: 'persegi', diamond: 'belah ketupat', none: 'tanpa' }[k] || 'tanpa' }

// ===========================================================================
// Kumpulan scene pool (base dict)
// ===========================================================================
const SCENE_POOL = BASE_SCENES.map((s, idx) => ({ idx: idx + 1, sc: s }))

// ===========================================================================
// Top-level
// ===========================================================================

function main() {
  // persiapan direktori
  for (const d of [ASSETS_DIR, PUBLIC_DIR]) {
    fs.mkdirSync(d, { recursive: true })
  }

  const analogiOut = []
  const klasifikasiOut = []

    // pilih scene yang cocok dengan aturan soal (apply() harus berhasil dan baseC beda dari baseA)
  for (let i = 0; i < 20; i++) {
    const ruleIdx = i
    const rule = RULES[ruleIdx % RULES.length]
    const pool = SCENE_POOL
    let baseA = null
    for (let k = 0; k < pool.length; k++) {
      const s = pool[(i + k) % pool.length].sc
      if (rule.apply(s)) { baseA = s; break }
    }
    let baseC = null
    for (let k = 0; k < pool.length; k++) {
      const idx = (i + 7 + k) % pool.length
      const s = pool[idx].sc
      if (rule.apply(s) && !sceneEqual(s, baseA)) { baseC = s; break }
    }
    if (!baseA || !baseC) {
      throw new Error(`tidak ada scene yang cocok untuk rule ${rule.id} pada soal ${i}`)
    }
    const baseB = pool[(i + 3) % pool.length].sc
    const a = buildAnalogi(i, baseA, baseB, baseC, ruleIdx, pool)
    a.ruleLabel = rule.label
    analogiOut.push(a)
  }

  for (let i = 0; i < 20; i++) {
    const majorIdx = modelIndex(i, 2, SCENE_POOL)
    const minorIdx = modelIndex(i, 5, SCENE_POOL)
    const maj = SCENE_POOL[majorIdx].sc
    const minr = SCENE_POOL[minorIdx].sc
    const ruleIdx = i + 2
    const k = buildKlasifikasi(i, maj, minr, ruleIdx)
    k.ruleLabel = KLS_RULES[ruleIdx % KLS_RULES.length].label
    klasifikasiOut.push(k)
  }

  // tulis file
  writeBundle(analogiOut, 'FR-ANA')
  writeBundle(klasifikasiOut, 'FR-KLS')

  writeRecordFile(analogiOut, klasifikasiOut)
  console.log(`Selesai: ${analogiOut.length} analogi + ${klasifikasiOut.length} klasifikasi, ${analogiOut.length * 5 + klasifikasiOut.length * 5} berkas opsi ditulis.`)
}

function writeRecordFile(analogiOut, klasifikasiOut) {
  const base = process.cwd()
  const segmen = []
  segmen.push('// otomatis dihasilkan dari scripts/build-fr-figural.mjs\n\nexport const analogiRecords = [')
  analogiOut.forEach((item, i) => {
    const idx = i + 1
    segmen.push(JSON.stringify({
      external_id: `FR-ANA-${idx}`,
      category: 'TIU',
      subtopic_code: 'TIU-FIGURAL',
      package_code: 'FR-050-T02',
      package_position: 20 + idx,
      cognitive_level: 'L3',
      difficulty: 'MEDIUM',
      stem: 'Perhatikan pasangan gambar berikut. Gambar manakah yang melanjutkan hubungan pasangan kedua?',
      options: { A: 'Gambar A', B: 'Gambar B', C: 'Gambar C', D: 'Gambar D', E: 'Gambar E' },
      answer_key: { correct_option: item.correctLabel },
      explanation: item.explanation,
      fast_track: {
        time_target_seconds: 55,
        steps: ['Perhatikan hubungan pasangan gambar pertama', 'Terapkan hubungan yang sama pada pasangan kedua', 'Pilih gambar yang sesuai'],
        rule_or_formula: item.ruleLabel || item.explanation.split('.')[0] || 'Hubungkan perubahan antar gambar',
        traps: ['Hanya melihat keseluruhan bentuk tanpa memperhatikan elemen yang berubah'],
      },
      image_url: `assets/figural-fr/FR-ANA-${idx.toString().padStart(3, '0')}.svg`,
      image_alt_text: `Soal analogi figural: ${item.explanation.split('.')[0]}`,
      question_type: 'SINGLE_CHOICE',
    }, null, 2))
  })
  segmen.push(']\n\nexport const klasifikasiRecords = [')
  klasifikasiOut.forEach((item, i) => {
    const idx = i + 1
    segmen.push(JSON.stringify({
      external_id: `FR-KLS-${idx}`,
      category: 'TIU',
      subtopic_code: 'TIU-FIGURAL',
      package_code: 'FR-050-T03',
      package_position: 20 + idx,
      cognitive_level: 'L3',
      difficulty: 'MEDIUM',
      stem: 'Empat gambar memiliki pola yang sama, sedangkan satu berbeda. Gambar manakah yang berbeda?',
      options: { A: 'Gambar A', B: 'Gambar B', C: 'Gambar C', D: 'Gambar D', E: 'Gambar E' },
      answer_key: { correct_option: item.correctLabel },
      explanation: item.explanation,
      fast_track: {
        time_target_seconds: 45,
        steps: ['Identifikasi kemiripan empat gambar', 'Temukan gambar yang melenceng', 'Pilih gambar tersebut'],
        rule_or_formula: 'Satu gambar berbeda dari keempat yang lain',
        traps: ['Mengabaikan perbedaan kecil'],
      },
      image_url: `assets/figural-fr/FR-KLS-${idx.toString().padStart(3, '0')}.svg`,
      image_alt_text: `Soal klasifikasi figural: ${item.explanation.split('.')[0]}`,
      question_type: 'SINGLE_CHOICE',
    }, null, 2))
  })
  segmen.push(']')
  fs.writeFileSync(path.join(base, 'scripts', 'data', 'fr-figural-records.mjs'), segmen.join(',\n'), 'utf8')
  console.log(`Data records figur ditulis ke scripts/data/fr-figural-records.mjs (${analogiOut.length} analogi + ${klasifikasiOut.length} klasifikasi).`)
}

function modelIndex(i, offset, pool) {
  return (i * 3 + offset) % pool.length
}

function writeBundle(records, prefix) {
  for (const item of records) {
    const idx = records.indexOf(item) + 1
    const stemName = `${prefix}-${idx.toString().padStart(3, '0')}.svg`
    const stemPath = path.join(ASSETS_DIR, stemName)
    const stemPublic = path.join(PUBLIC_DIR, stemName)
    fs.writeFileSync(stemPath, item.stem, 'utf8')
    fs.writeFileSync(stemPublic, item.stem, 'utf8')

    // tulis opsi
    item.optionSvgs.forEach((svg, i) => {
      const optName = `${prefix}-${idx.toString().padStart(3, '0')}-${LABELS[i]}.svg`
      const optPath = path.join(ASSETS_DIR, optName)
      const optPublic = path.join(PUBLIC_DIR, optName)
      fs.writeFileSync(optPath, svg, 'utf8')
      fs.writeFileSync(optPublic, svg, 'utf8')
    })

    // catat informasi tambahan (bukan disimpan ke image, cuma log).
    console.log(`[stem] ${stemName}`)
  }
}

main()
