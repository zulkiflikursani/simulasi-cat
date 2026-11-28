#!/usr/bin/env node
// Isi ambang batas SKD (scoring_config.passing_grade) untuk paket yang belum punya.
// Nilai diturunkan proporsional dari ambang nasional 65/80/166 (maks 150/175/225)
// terhadap skor maksimum kategori di paket tersebut (5 poin per soal).
// Paket yang sudah punya ambang batas tidak diubah kecuali dipanggil dengan --force.
// Jalankan: node --env-file=.env scripts/seed-passing-grade.mjs [--force]

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const FORCE = process.argv.includes("--force");
const CATEGORIES = ["TWK", "TIU", "TKP"];
const RATIO = { TWK: 65 / 150, TIU: 80 / 175, TKP: 166 / 225 };
const POINT_PER_QUESTION = 5;

function readGrade(config) {
  if (!config || typeof config !== "object") return null;
  const raw = config.passing_grade;
  if (!raw || typeof raw !== "object") return null;
  if (CATEGORIES.some((c) => typeof raw[c] !== "number" || raw[c] <= 0)) return null;
  return raw;
}

const packages = await prisma.package.findMany({ orderBy: { code: "asc" } });
let updated = 0;
let skipped = 0;

for (const pkg of packages) {
  const links = await prisma.packageQuestion.findMany({
    where: { package_id: pkg.id },
    select: { question_version: { select: { question: { select: { category: true } } } } },
  });

  const counts = { TWK: 0, TIU: 0, TKP: 0 };
  for (const link of links) {
    const category = link.question_version.question?.category;
    if (category in counts) counts[category] += 1;
  }

  const maxScore = {};
  for (const category of CATEGORIES) maxScore[category] = counts[category] * POINT_PER_QUESTION;

  const existing = readGrade(pkg.scoring_config);
  if (existing && !FORCE) {
    skipped += 1;
    console.log(`${pkg.code}: sudah diatur (TWK ${existing.TWK} · TIU ${existing.TIU} · TKP ${existing.TKP})`);
    continue;
  }

  if (CATEGORIES.some((c) => maxScore[c] <= 0)) {
    console.log(`${pkg.code}: dilewati, komposisi soal belum lengkap (${counts.TWK}/${counts.TIU}/${counts.TKP})`);
    continue;
  }

  const grade = {};
  for (const category of CATEGORIES) {
    grade[category] = Math.ceil(RATIO[category] * maxScore[category]);
  }

  const config =
    pkg.scoring_config && typeof pkg.scoring_config === "object" ? pkg.scoring_config : {};

  await prisma.package.update({
    where: { id: pkg.id },
    data: { scoring_config: { ...config, passing_grade: grade } },
  });
  updated += 1;
  console.log(
    `${pkg.code}: ${counts.TWK}/${counts.TIU}/${counts.TKP} soal, maks ${maxScore.TWK}/${maxScore.TIU}/${maxScore.TKP} ` +
      `→ ambang TWK ${grade.TWK} · TIU ${grade.TIU} · TKP ${grade.TKP}`
  );
}

console.log(`\nSelesai. Diperbarui: ${updated}, sudah diatur: ${skipped}, total paket: ${packages.length}`);
await prisma.$disconnect();
