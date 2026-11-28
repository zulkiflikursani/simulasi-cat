#!/usr/bin/env node
// Sinkronkan isi bank soal di database dengan file sumber bank-soal/gen/*.json.
//
// Latar belakang: seed lama mencocokkan record hanya lewat external_id. Ketika
// bank soal digenerasi ulang (urutan/posisi berubah), external_id berubah dan
// seed menganggap semua soal "baru", sehingga isi lama yang duplikatif tertinggal.
//
// Skrip ini mencocokkan soal lewat (package_code, package_position) — invariant
// yang stabil — lalu:
//   - memperbarui versi soal di tempat bila belum dipakai attempt;
//   - membuat QuestionVersion baru (dan menandai versi lama immutable) bila versi
//     tersebut sudah dipakai attempt, agar riwayat ujian tidak berubah.
//
// Jalankan: node scripts/resync-bank-soal.mjs [--dry-run]

import { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const prisma = new PrismaClient();
const DRY_RUN = process.argv.includes("--dry-run");
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const BANK_DIR = path.join(SCRIPT_DIR, "..", "bank-soal", "gen");

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function contentHash(record) {
  return sha256(
    JSON.stringify({
      stem: record.stem,
      options: record.options,
      answer_key: record.answer_key,
      image_url: record.image_url || null,
    }),
  );
}

// Bandingkan JSON terlepas dari urutan kunci (MySQL menormalkan kunci JSON).
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        acc[key] = canonical(value[key]);
        return acc;
      }, {});
  }
  return value;
}

function sameJson(a, b) {
  return JSON.stringify(canonical(a ?? null)) === JSON.stringify(canonical(b ?? null));
}

function extraFields(record) {
  return {
    fast_track: record.fast_track ?? null,
    option_rationales: record.option_rationales ?? null,
  };
}

function optionRows(record) {
  return Object.keys(record.options)
    .sort()
    .map((label, index) => {
      const isTkp = record.question_type === "TKP";
      return {
        label,
        text: record.options[label],
        is_correct: record.question_type === "SINGLE_CHOICE" && record.answer_key.correct_option === label,
        score: isTkp ? record.answer_key[`score_${label.toLowerCase()}`] ?? null : null,
        order_index: index,
      };
    });
}

// Isi/segarkan fast_track & option_rationales pada versi yang isinya sudah sesuai.
async function syncExtraFields(db, current, item) {
  if (
    sameJson(current.fast_track, item.fast_track) &&
    sameJson(current.option_rationales, item.option_rationales)
  ) {
    return false;
  }
  await db.questionVersion.update({ where: { id: current.id }, data: extraFields(item) });
  return true;
}

async function loadRecords() {
  const files = fs.readdirSync(BANK_DIR).filter((file) => file.endsWith(".json"));
  const records = files.map((file) =>
    JSON.parse(fs.readFileSync(path.join(BANK_DIR, file), "utf8")),
  );

  const byPackage = new Map();
  const seenExternalId = new Set();
  for (const record of records) {
    if (seenExternalId.has(record.external_id)) {
      throw new Error(`external_id duplikat di sumber: ${record.external_id}`);
    }
    seenExternalId.add(record.external_id);

    if (!byPackage.has(record.package_code)) byPackage.set(record.package_code, []);
    byPackage.get(record.package_code).push(record);
  }

  for (const [code, items] of byPackage) {
    const positions = items.map((item) => item.package_position).sort((a, b) => a - b);
    const unique = new Set(positions);
    if (positions.length !== 50 || unique.size !== 50 || positions[0] !== 1 || positions[49] !== 50) {
      throw new Error(`Paket ${code}: posisi harus tepat 1..50 (ditemukan ${positions.length} baris)`);
    }
    const hashes = new Set(items.map(contentHash));
    if (hashes.size !== items.length) {
      throw new Error(`Paket ${code}: sumber masih memuat ${items.length - hashes.size} soal duplikat`);
    }
  }

  return { records, byPackage };
}

async function main() {
  const { records, byPackage } = await loadRecords();
  console.log(`Sumber: ${records.length} soal dalam ${byPackage.size} paket (tanpa duplikat).`);

  const packages = await prisma.package.findMany({ where: { code: { in: [...byPackage.keys()] } } });
  if (packages.length !== byPackage.size) {
    const found = new Set(packages.map((pkg) => pkg.code));
    const missing = [...byPackage.keys()].filter((code) => !found.has(code));
    throw new Error(`Paket belum ada di database: ${missing.join(", ")}`);
  }

  const attemptQuestions = await prisma.attemptQuestion.findMany({
    select: { question_version_id: true },
  });
  const usedByAttempt = new Set(attemptQuestions.map((row) => row.question_version_id));
  console.log(`Versi soal yang dipakai attempt (tidak boleh diubah): ${usedByAttempt.size}`);

  let updated = 0;
  let versioned = 0;
  let moved = 0;
  let skipped = 0;
  let metadata = 0;

  for (const pkg of packages) {
    const items = byPackage.get(pkg.code);
    const links = await prisma.packageQuestion.findMany({
      where: { package_id: pkg.id },
      include: {
        question_version: {
          select: {
            id: true,
            question_id: true,
            content_hash: true,
            version: true,
            fast_track: true,
            option_rationales: true,
          },
        },
      },
    });
    const byPosition = new Map(links.map((link) => [link.position, link]));

    if (links.length !== 50) {
      throw new Error(`Paket ${pkg.code}: database berisi ${links.length} soal, bukan 50`);
    }

    // Fase 1: kosongkan external_id yang akan dipakai agar tidak bentrok.
    const desiredIds = items.map((item) => item.external_id);
    const targetByExternalId = new Map(
      items.map((item) => [
        item.external_id,
        byPosition.get(item.package_position)?.question_version.question_id,
      ]),
    );
    const holders = (
      await prisma.question.findMany({
        where: { external_id: { in: desiredIds } },
        select: { id: true, external_id: true },
      })
    ).filter((holder) => targetByExternalId.get(holder.external_id) !== holder.id);
    if (holders.length > 0) {
      moved += holders.length;
      if (!DRY_RUN) {
        // external_id wajib unik dan tidak boleh null: pakai nilai sementara dulu.
        for (const holder of holders) {
          await prisma.question.update({
            where: { id: holder.id },
            data: { external_id: `tmp-${holder.id}` },
          });
        }
      }
    }

    for (const item of items) {
      const link = byPosition.get(item.package_position);
      if (!link) throw new Error(`Paket ${pkg.code}: posisi ${item.package_position} tidak ada di database`);

      const current = link.question_version;
      const desiredHash = contentHash(item);
      const isUsed = usedByAttempt.has(current.id);

      const questionData = {
        external_id: item.external_id,
        category: item.category,
        subtopic_code: item.subtopic_code || null,
        question_type: item.question_type,
      };

      if (isUsed && current.content_hash === desiredHash) {
        // Versi ini milik riwayat ujian tetapi isinya sudah sama dengan sumber:
        // jangan buat versi baru yang identik (mencegah duplikasi versi).
        skipped += 1;
        if (!DRY_RUN) {
          await prisma.question.update({ where: { id: current.question_id }, data: questionData });
          if (await syncExtraFields(prisma, current, item)) metadata += 1;
        }
        continue;
      }

      if (isUsed) {
        // Versi ini milik riwayat ujian: buat versi baru, versi lama dibekukan.
        versioned += 1;
        if (DRY_RUN) continue;
        await prisma.$transaction(async (tx) => {
          await tx.question.update({ where: { id: current.question_id }, data: questionData });

          const latest = await tx.questionVersion.findFirst({
            where: { question_id: current.question_id },
            orderBy: { version: "desc" },
            select: { version: true },
          });
          const nextVersion = (latest?.version ?? current.version) + 1;

          const created = await tx.questionVersion.create({
            data: {
              question_id: current.question_id,
              version: nextVersion,
              stem: item.stem,
              explanation: item.explanation || null,
              content_hash: desiredHash,
              image_url: item.image_url || null,
              image_alt_text: item.image_alt_text || null,
              ...extraFields(item),
              is_immutable: false,
              options: { create: optionRows(item) },
            },
          });

          await tx.questionVersion.update({
            where: { id: current.id },
            data: { is_immutable: true },
          });
          await tx.question.update({
            where: { id: current.question_id },
            data: { current_version_id: created.id },
          });
          await tx.packageQuestion.update({
            where: { id: link.id },
            data: { question_version_id: created.id },
          });
        });
        continue;
      }

      if (current.content_hash === desiredHash) {
        skipped += 1;
        if (!DRY_RUN) {
          await prisma.question.update({ where: { id: current.question_id }, data: questionData });
          if (await syncExtraFields(prisma, current, item)) metadata += 1;
        }
        continue;
      }

      updated += 1;
      if (DRY_RUN) continue;

      await prisma.$transaction(async (tx) => {
        await tx.question.update({ where: { id: current.question_id }, data: questionData });
        await tx.questionVersion.update({
          where: { id: current.id },
          data: {
            stem: item.stem,
            explanation: item.explanation || null,
            content_hash: desiredHash,
            image_url: item.image_url || null,
            image_alt_text: item.image_alt_text || null,
            ...extraFields(item),
          },
        });
        await tx.questionOption.deleteMany({ where: { question_version_id: current.id } });
        await tx.questionOption.createMany({
          data: optionRows(item).map((option) => ({ ...option, question_version_id: current.id })),
        });
      });
    }
  }

  console.log(
    `\nSelesai${DRY_RUN ? " (dry run)" : ""}. Diperbarui: ${updated}, versi baru: ${versioned}, ` +
      `sudah sesuai: ${skipped}, metadata (fast_track/rationales) diperbarui: ${metadata}, ` +
      `external_id dipindahkan: ${moved}`,
  );
}

main()
  .catch((error) => {
    console.error("Gagal resync:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
