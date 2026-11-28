#!/usr/bin/env node
// Seed bank soal 1.000 record dari JSON ke MySQL via Prisma Client
// Jalankan: DATABASE_URL="..." node scripts/seed-bank-soal.js
// Catatan: seed mencocokkan record lewat external_id saja. Bila bank soal pernah
// digenerasi ulang, pakai `node scripts/resync-bank-soal.mjs` untuk menyelaraskan
// isi database dengan bank-soal/gen/*.json (berdasarkan package + posisi).

const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parse/sync");

const prisma = new PrismaClient();

const BANK_DIR = path.join(__dirname, "..", "bank-soal", "gen");
const MANIFEST = path.join(__dirname, "..", "bank-soal", "BANK-SOAL-1000-HOTS-MANIFEST.csv");

function sha256(str) {
  const crypto = require("crypto");
  return crypto.createHash("sha256").update(str).digest("hex");
}

async function main() {
  // Baca manifest
  const manifestContent = fs.readFileSync(MANIFEST, "utf8");
  const records = csv.parse(manifestContent, { columns: true, skip_empty_lines: true });
  console.log(`Manifest: ${records.length} record`);

  // Kumpulkan package codes unik
  const packageCodes = [...new Set(records.map((r) => r.package_code))];
  console.log(`Paket: ${packageCodes.join(", ")}`);

  // Buat semua package
  const packages = {};
  for (const code of packageCodes) {
    let pkg = await prisma.package.findUnique({ where: { code } });
    if (!pkg) {
      pkg = await prisma.package.create({
        data: {
          code,
          title: `CAT CPNS HOTS ${code}`,
          status: "DRAFT",
          duration_seconds: 4500,
          question_count: 50,
          scoring_config: {},
          version: 1,
        },
      });
      console.log(`✔ Package dibuat: ${pkg.code}`);
    } else {
      console.log(`- Package sudah ada: ${pkg.code}`);
    }
    packages[code] = pkg;
  }

  // Baca semua JSON
  const files = fs.readdirSync(BANK_DIR).filter((f) => f.endsWith(".json")).sort();

  let imported = 0;
  let skipped = 0;
  let errors = 0;

  for (const file of files) {
    const p = path.join(BANK_DIR, file);
    let raw;
    try {
      raw = JSON.parse(fs.readFileSync(p, "utf8"));
    } catch (e) {
      console.error(`✖ ${file}: JSON tidak valid (${e.message})`);
      errors++;
      continue;
    }

    const extId = raw.external_id;

    // Cek apakah sudah ada (idempotent by external_id)
    const existing = await prisma.question.findUnique({
      where: { external_id: extId },
      include: { versions: true },
    });

    if (existing) {
      skipped++;
      continue;
    }

    const pkg = packages[raw.package_code];
    if (!pkg) {
      console.error(`✖ ${extId}: package ${raw.package_code} tidak ditemukan`);
      errors++;
      continue;
    }

    try {
      await prisma.$transaction(async (tx) => {
        // Buat Question
        const question = await tx.question.create({
          data: {
            external_id: extId,
            category: raw.category,
            subtopic_code: raw.subtopic_code,
            question_type: raw.question_type,
            status: raw.review_status === "APPROVED" ? "ACTIVE" : "DRAFT",
          },
        });

        // Buat QuestionVersion
        const contentHash = sha256(
          JSON.stringify({
            stem: raw.stem,
            options: raw.options,
            answer_key: raw.answer_key,
            image_url: raw.image_url || null,
          })
        );

        const version = await tx.questionVersion.create({
          data: {
            question_id: question.id,
            version: raw.version || 1,
            stem: raw.stem,
            explanation: raw.explanation || null,
            content_hash: contentHash,
            image_url: raw.image_url || null,
            image_alt_text: raw.image_alt_text || null,
            is_immutable: false,
          },
        });

        // Buat QuestionOption
        const labels = Object.keys(raw.options).sort();
        for (let i = 0; i < labels.length; i++) {
          const label = labels[i];
          const text = raw.options[label];
          let isCorrect = false;
          let score = null;

          if (raw.question_type === "SINGLE_CHOICE") {
            isCorrect = raw.answer_key.correct_option === label;
          } else if (raw.question_type === "TKP") {
            score = raw.answer_key[`score_${label.toLowerCase()}`];
          }

          await tx.questionOption.create({
            data: {
              question_version_id: version.id,
              label,
              text,
              is_correct: isCorrect,
              score,
              order_index: i,
            },
          });
        }

        // Link ke package
        await tx.packageQuestion.create({
          data: {
            package_id: pkg.id,
            package_version_id: pkg.id,
            question_version_id: version.id,
            position: raw.package_position || imported + 1,
          },
        });

        // Update current_version di Question
        await tx.question.update({
          where: { id: question.id },
          data: { current_version_id: version.id },
        });
      });

      imported++;
      if (imported % 100 === 0) {
        console.log(`  ... ${imported} diimport`);
      }
    } catch (e) {
      console.error(`✖ ${extId}: ${e.message}`);
      errors++;
    }
  }

  console.log(`\nSelesai. Diimport: ${imported}, Dilewati: ${skipped}, Error: ${errors}, Total file: ${files.length}`);
}

main()
  .catch((e) => {
    console.error("Error seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
