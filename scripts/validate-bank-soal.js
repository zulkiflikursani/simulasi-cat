#!/usr/bin/env node
// Validasi bank soal sesuai BANK-SOAL-1000-HOTS-SPEC.md bab 6, 7, 14, dan 15.
// Cek skema + mutu konten: duplikasi stem, placeholder, keseimbangan kunci,
// kelengkapan skor TKP, dan keberadaan aset figural.
// Jalankan: node scripts/validate-bank-soal.js

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const BANK_DIR = path.join(ROOT, "bank-soal", "gen");
const MANIFEST = path.join(ROOT, "bank-soal", "BANK-SOAL-1000-HOTS-MANIFEST.csv");
const FIG_DIR = path.join(ROOT, "assets", "figural");

const CATEGORIES = ["TWK", "TIU", "TKP"];
const TYPES = ["SINGLE_CHOICE", "TKP"];
const LEVELS = ["L2", "L3", "L4"];
const DIFFICULTY = ["EASY", "MEDIUM", "HARD"];
const REVIEW = ["DRAFT", "EXPERT_REVIEW", "REVISION", "APPROVED", "PUBLISHED"];
const LETTERS = ["A", "B", "C", "D", "E"];
const PLACEHOLDERS = [
  "opsi a yang masuk akal",
  "soal tiu mengenai",
  "situasi tkp di kantor",
  "pembahasan logis berdasarkan konteks soal",
  "{subtopic}",
];

// Kuota subtopik SPEC bab 4
const QUOTA = {
  "TWK-NAS": 60, "TWK-PAN": 70, "TWK-UUD": 90, "TWK-BTK": 40,
  "TWK-PKN": 40, "TWK-PEMDA": 60, "TWK-TANTANGAN": 40,
  "TIU-ANALOGI": 40, "TIU-SILOGISME": 50, "TIU-MAKNA": 30, "TIU-BACAAN": 80,
  "TIU-DERET": 50, "TIU-ARITMATIKA": 40, "TIU-PROPORSI": 25, "TIU-DATA": 25,
  "TIU-FIGURAL": 60,
  "TKP-INTEGRITAS": 40, "TKP-PELAYANAN": 40, "TKP-KERJASAMA": 35,
  "TKP-ETOS": 35, "TKP-KEPUTUSAN": 30, "TKP-TEKNOLOGI": 20,
};

let errors = 0;
let warnings = 0;

const err = (msg) => { console.error("✖", msg); errors++; };
const warn = (msg) => { console.warn("!", msg); warnings++; };

function parseManifest() {
  const lines = fs.readFileSync(MANIFEST, "utf8").trim().split(/\r?\n/);
  const header = lines[0].split(",");
  return lines.slice(1).map((line) => {
    const cells = line.split(",");
    const row = {};
    header.forEach((h, i) => { row[h.trim()] = (cells[i] || "").trim(); });
    return row;
  });
}

const manifest = parseManifest();
const manifestById = new Map(manifest.map((r) => [r.external_id, r]));

const files = fs.readdirSync(BANK_DIR).filter((f) => f.endsWith(".json"));
const records = [];
const stemSeen = new Map();

for (const file of files) {
  const p = path.join(BANK_DIR, file);
  let q;
  try {
    q = JSON.parse(fs.readFileSync(p, "utf8"));
  } catch (e) {
    err(`${file}: JSON tidak valid (${e.message})`);
    continue;
  }
  records.push(q);
  const id = q.external_id || file;

  for (const field of ["external_id", "category", "subtopic_code", "package_code", "package_position",
    "question_type", "cognitive_level", "difficulty", "stem", "options", "answer_key",
    "explanation", "fast_track", "source_refs", "version", "author", "reviewer", "review_status"]) {
    if (q[field] === undefined || q[field] === null || q[field] === "") {
      err(`${id}: field wajib '${field}' kosong`);
    }
  }

  if (!CATEGORIES.includes(q.category)) err(`${id}: kategori '${q.category}' tidak dikenal`);
  if (!TYPES.includes(q.question_type)) err(`${id}: question_type '${q.question_type}' tidak valid`);
  if (!LEVELS.includes(q.cognitive_level)) err(`${id}: cognitive_level tidak valid`);
  if (!DIFFICULTY.includes(q.difficulty)) err(`${id}: difficulty tidak valid`);
  if (!REVIEW.includes(q.review_status)) err(`${id}: review_status tidak valid`);
  if (q.subtopic_code && !(q.subtopic_code in QUOTA)) err(`${id}: subtopik '${q.subtopic_code}' tidak ada di kuota`);
  if (manifestById.get(q.external_id) === undefined) err(`${id}: external_id tidak ada di manifest`);

  const opts = q.options || {};
  const texts = LETTERS.map((l) => (opts[l] || "").trim());
  if (texts.some((t) => t.length === 0)) err(`${id}: opsi A-E harus lengkap`);
  if (new Set(texts.map((t) => t.toLowerCase())).size !== texts.filter(Boolean).length) {
    err(`${id}: ada teks opsi yang duplikat`);
  }

  if (q.question_type === "SINGLE_CHOICE") {
    const key = q.answer_key && q.answer_key.correct_option;
    if (!LETTERS.includes(key)) err(`${id}: correct_option harus A-E`);
    ["score_a", "score_b", "score_c", "score_d", "score_e"].forEach((s) => {
      if (q.answer_key && q.answer_key[s] !== undefined) err(`${id}: SINGLE_CHOICE tidak boleh punya ${s}`);
    });
  } else {
    const scores = LETTERS.map((l) => q.answer_key && q.answer_key[`score_${l.toLowerCase()}`]);
    if (scores.some((s) => typeof s !== "number" || s < 1 || s > 5)) err(`${id}: skor TKP harus 1-5`);
    if (new Set(scores).size !== 5) err(`${id}: skor TKP harus unik 1-5 (masing-masing sekali)`);
    if (q.answer_key && q.answer_key.correct_option !== undefined) err(`${id}: TKP tidak boleh punya correct_option`);
    if (!q.option_rationales) err(`${id}: TKP wajib punya option_rationales`);
    else {
      LETTERS.forEach((l) => {
        const r = q.option_rationales[l];
        if (!r) err(`${id}: rationale opsi ${l} kosong`);
        else if (!r.startsWith(`Skor ${q.answer_key[`score_${l.toLowerCase()}`]}:`)) {
          err(`${id}: rationale opsi ${l} tidak sesuai skornya`);
        }
      });
    }
  }

  const ft = q.fast_track || {};
  ["time_target_seconds", "steps", "rule_or_formula", "elimination", "traps", "check_10_detik"].forEach((f) => {
    if (ft[f] === undefined) err(`${id}: fast_track.${f} wajib diisi`);
  });
  if (Array.isArray(ft.steps) && (ft.steps.length < 2 || ft.steps.length > 5)) {
    err(`${id}: fast_track.steps harus 2-5 langkah`);
  }
  if (Array.isArray(ft.traps) && ft.traps.length === 0) err(`${id}: fast_track.traps kosong`);

  if (q.subtopic_code === "TIU-FIGURAL") {
    if (!q.image_url) err(`${id}: soal figural wajib punya image_url`);
    if (!q.image_alt_text) err(`${id}: soal figural wajib punya image_alt_text`);
    if (q.image_url) {
      const asset = path.join(ROOT, q.image_url);
      if (!fs.existsSync(asset)) err(`${id}: berkas gambar tidak ditemukan (${q.image_url})`);
      else if (fs.statSync(asset).size < 200) err(`${id}: berkas gambar terlalu kecil / tidak valid`);
    }
  } else if (q.image_url) {
    warn(`${id}: image_url di luar soal figural`);
  }

  const text = `${q.stem}\n${q.explanation}`.toLowerCase();
  for (const marker of PLACEHOLDERS) {
    if (text.includes(marker)) err(`${id}: konten masih placeholder ('${marker}')`);
  }

  // Kode subtopik internal tidak boleh bocor ke teks soal (mis. "Kasus twk-nas ...").
  const leaked = text.match(/\b(?:twk|tiu|tkp)-[a-z]+\b/);
  if (leaked) err(`${id}: kode subtopik '${leaked[0]}' muncul di teks soal`);

  // Soal figural memakai stem generik; pembeda utamanya adalah gambar.
  if (q.subtopic_code !== "TIU-FIGURAL") {
    const normalized = (q.stem || "").replace(/\s+/g, " ").trim().toLowerCase();
    if (stemSeen.has(normalized)) {
      err(`${id}: stem duplikat dengan ${stemSeen.get(normalized)}`);
    } else {
      stemSeen.set(normalized, id);
    }
  }

  if (q.review_status === "APPROVED" && q.reviewer === q.author) {
    err(`${id}: APPROVED tidak boleh reviewer == author`);
  }
}

// ---- Pemeriksaan jumlah & komposisi
if (records.length !== 1000) err(`jumlah record ${records.length}, seharusnya 1000`);
if (manifest.length !== 1000) err(`jumlah baris manifest ${manifest.length}, seharusnya 1000`);
if (new Set(records.map((r) => r.external_id)).size !== records.length) err("ada external_id duplikat");

const bySubtopic = {};
for (const r of records) bySubtopic[r.subtopic_code] = (bySubtopic[r.subtopic_code] || 0) + 1;
for (const [code, quota] of Object.entries(QUOTA)) {
  if ((bySubtopic[code] || 0) !== quota) err(`subtopik ${code}: ${bySubtopic[code] || 0} soal, seharusnya ${quota}`);
}

const packages = {};
for (const r of records) {
  packages[r.package_code] = packages[r.package_code] || [];
  packages[r.package_code].push(r);
}

const bankKey = { A: 0, B: 0, C: 0, D: 0, E: 0 };
const bankScore5 = { A: 0, B: 0, C: 0, D: 0, E: 0 };
const levelTotals = { L2: 0, L3: 0, L4: 0 };
const diffTotals = { EASY: 0, MEDIUM: 0, HARD: 0 };

for (const [pkg, items] of Object.entries(packages)) {
  if (items.length !== 50) err(`${pkg}: ${items.length} soal, seharusnya 50`);
  const catCount = { TWK: 0, TIU: 0, TKP: 0 };
  items.forEach((r) => { catCount[r.category]++; });
  if (catCount.TWK !== 20 || catCount.TIU !== 20 || catCount.TKP !== 10) {
    err(`${pkg}: komposisi ${catCount.TWK}/${catCount.TIU}/${catCount.TKP}, seharusnya 20/20/10`);
  }
  const positions = new Set(items.map((r) => r.package_position));
  if (positions.size !== items.length) err(`${pkg}: package_position duplikat`);

  const keyCount = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  const score5Count = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  for (const r of items) {
    levelTotals[r.cognitive_level]++;
    diffTotals[r.difficulty]++;
    if (r.question_type === "SINGLE_CHOICE") {
      keyCount[r.answer_key.correct_option]++;
      bankKey[r.answer_key.correct_option]++;
    } else {
      const five = LETTERS.find((l) => r.answer_key[`score_${l.toLowerCase()}`] === 5);
      score5Count[five]++;
      bankScore5[five]++;
    }
  }
  LETTERS.forEach((l) => {
    if (keyCount[l] !== 8) err(`${pkg}: kunci pilihan ganda ${l} muncul ${keyCount[l]}x, target 8x`);
    if (score5Count[l] !== 2) err(`${pkg}: skor 5 TKP ${l} muncul ${score5Count[l]}x, target 2x`);
  });
}

if (Object.keys(packages).length !== 20) err(`jumlah paket ${Object.keys(packages).length}, seharusnya 20`);

const devLevel = Object.entries(levelTotals)
  .filter(([k, v]) => Math.abs(v - ({ L2: 600, L3: 300, L4: 100 }[k])) > 30)
  .map(([k, v]) => `${k}=${v}`)
  .join(", ");
const devDiff = Object.entries(diffTotals)
  .filter(([k, v]) => Math.abs(v - ({ EASY: 150, MEDIUM: 500, HARD: 350 }[k])) > 30)
  .map(([k, v]) => `${k}=${v}`)
  .join(", ");
if (devLevel) warn(`deviasi distribusi kognitif (toleransi 30): ${devLevel}`);
if (devDiff) warn(`deviasi distribusi kesulitan (toleransi 30): ${devDiff}`);

console.log(`\nRecord diperiksa: ${records.length}`);
console.log(`Kognitif: ${JSON.stringify(levelTotals)}`);
console.log(`Kesulitan: ${JSON.stringify(diffTotals)}`);
console.log(`Kunci pilihan ganda: ${JSON.stringify(bankKey)} (target 160 per huruf)`);
console.log(`Opsi TKP skor 5: ${JSON.stringify(bankScore5)} (target 40 per huruf)`);

if (errors > 0) {
  console.error(`\n${errors} error ditemukan. Bank belum lulus validasi.`);
  process.exit(1);
}
console.log(`\nSemua record lulus validasi (${warnings} peringatan).`);
