#!/usr/bin/env node
// Audit duplikasi soal langsung di database.
// Memeriksa: struktur paket, posisi, versi soal yang dipakai berulang, content_hash,
// stem identik (dalam paket, lintas paket, dan seluruh versi historis), teks opsi
// ganda, soal tanpa paket, serta soal berulang di dalam satu attempt.
// Jalankan: npm run check:soal
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const problems = [];
const add = (msg) => problems.push(msg);
const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();

async function main() {
  const counts = {
    question: await prisma.question.count(),
    version: await prisma.questionVersion.count(),
    option: await prisma.questionOption.count(),
    package: await prisma.package.count(),
    packageQuestion: await prisma.packageQuestion.count(),
    attempt: await prisma.attempt.count(),
  };
  console.log("Jumlah baris:", JSON.stringify(counts));

  const packages = await prisma.package.findMany({ orderBy: { code: "asc" } });
  const linksByPackage = new Map();

  for (const pkg of packages) {
    const links = await prisma.packageQuestion.findMany({
      where: { package_id: pkg.id },
      orderBy: { position: "asc" },
      include: {
        question_version: {
          include: {
            options: { orderBy: { label: "asc" } },
            question: { select: { external_id: true, category: true, subtopic_code: true } },
          },
        },
      },
    });
    linksByPackage.set(pkg, links);

    if (links.length !== pkg.question_count) {
      add(`${pkg.code}: ${links.length} PackageQuestion, question_count=${pkg.question_count}`);
    }
    const positions = links.map((l) => l.position);
    if (positions.length !== 50 || new Set(positions).size !== 50) {
      add(`${pkg.code}: posisi tidak tepat 1..50 unik (${positions.length}, unik ${new Set(positions).size})`);
    }
    const versionIds = links.map((l) => l.question_version_id);
    if (new Set(versionIds).size !== versionIds.length) {
      add(`${pkg.code}: ${versionIds.length - new Set(versionIds).size} versi soal dipakai >1x dalam paket`);
    }
    const extIds = links.map((l) => l.question_version.question.external_id);
    if (new Set(extIds).size !== extIds.length) {
      add(`${pkg.code}: external_id duplikat dalam paket`);
    }
    const hashes = links.map((l) => l.question_version.content_hash);
    if (new Set(hashes).size !== hashes.length) {
      add(`${pkg.code}: content_hash duplikat dalam paket`);
    }
    const cat = { TWK: 0, TIU: 0, TKP: 0 };
    links.forEach((l) => { cat[l.question_version.question.category]++; });
    if (cat.TWK !== 20 || cat.TIU !== 20 || cat.TKP !== 10) {
      add(`${pkg.code}: komposisi ${cat.TWK}/${cat.TIU}/${cat.TKP}, seharusnya 20/20/10`);
    }
    const stems = new Map();
    for (const l of links) {
      const q = l.question_version;
      if (q.question.subtopic_code !== "TIU-FIGURAL") {
        const k = norm(q.stem);
        if (stems.has(k)) add(`${pkg.code}: stem identik posisi ${stems.get(k)} & ${l.position}`);
        else stems.set(k, l.position);
      }
      const texts = q.options.map((o) => norm(o.text));
      if (new Set(texts).size !== texts.length) {
        add(`${pkg.code} pos ${l.position}: teks opsi ada yang sama (${q.question.external_id})`);
      }
      if (q.options.length !== 5) {
        add(`${pkg.code} pos ${l.position}: ${q.options.length} opsi, seharusnya 5`);
      }
    }
  }

  const allLinks = [...linksByPackage.values()].flat();
  const stemGlobal = new Map();
  const hashGlobal = new Map();
  for (const l of allLinks) {
    const q = l.question_version;
    const ext = q.question.external_id;
    if (q.question.subtopic_code !== "TIU-FIGURAL") {
      const k = norm(q.stem);
      if (stemGlobal.has(k)) add(`stem identik lintas paket: ${stemGlobal.get(k)} <-> ${ext}`);
      else stemGlobal.set(k, ext);
    }
    if (hashGlobal.has(q.content_hash)) add(`content_hash identik lintas paket: ${hashGlobal.get(q.content_hash)} <-> ${ext}`);
    else hashGlobal.set(q.content_hash, ext);
  }

  // Soal yang tidak lagi terhubung paket aktif (sisa seed lama).
  const linkedQuestionIds = new Set(allLinks.map((l) => l.question_version.question_id));
  const allQuestions = await prisma.question.findMany({
    select: { id: true, external_id: true, status: true, _count: { select: { versions: true } } },
  });
  const unlinked = allQuestions.filter((q) => !linkedQuestionIds.has(q.id));
  if (unlinked.length) {
    add(`${unlinked.length} Question tidak terhubung paket aktif`);
    for (const q of unlinked.slice(0, 20)) {
      console.log(`   - ${q.external_id} status=${q.status} versions=${q._count.versions}`);
    }
  }

  // current_version harus konsisten dengan versi yang dipakai paket.
  const currentById = new Map(allQuestions.map((q) => [q.id, q]));
  const currentRows = await prisma.question.findMany({ select: { id: true, current_version_id: true } });
  const currentVersionOf = new Map(currentRows.map((q) => [q.id, q.current_version_id]));
  let missingCurrent = 0;
  let mismatchCurrent = 0;
  for (const l of allLinks) {
    const qid = l.question_version.question_id;
    if (!currentVersionOf.get(qid)) missingCurrent++;
    else if (currentVersionOf.get(qid) !== l.question_version_id) mismatchCurrent++;
  }
  if (missingCurrent) add(`${missingCurrent} Question tanpa current_version`);
  if (mismatchCurrent) add(`${mismatchCurrent} paket memakai versi yang bukan current_version`);
  void currentById;

  // Stem duplikat di seluruh versi (termasuk versi historis yang dibekukan).
  const versions = await prisma.questionVersion.findMany({
    select: {
      id: true,
      version: true,
      stem: true,
      is_immutable: true,
      question: { select: { external_id: true, subtopic_code: true } },
    },
  });
  const activeVersionIds = new Set(allLinks.map((l) => l.question_version_id));
  const byStem = new Map();
  for (const v of versions) {
    if (v.question.subtopic_code === "TIU-FIGURAL") continue;
    const k = norm(v.stem);
    const prev = byStem.get(k);
    if (prev && prev.question.external_id !== v.question.external_id) {
      const scope = activeVersionIds.has(v.id) || activeVersionIds.has(prev.id) ? "AKTIF" : "historis";
      add(`stem duplikat (${scope}): ${prev.question.external_id} v${prev.version} <-> ${v.question.external_id} v${v.version}`);
    } else if (!prev) {
      byStem.set(k, v);
    }
  }

  // Soal berulang di dalam satu attempt.
  const attempts = await prisma.attempt.findMany({
    include: {
      user: { select: { email: true } },
      attempt_questions: {
        include: {
          question_version: {
            select: {
              stem: true,
              image_url: true,
              question: { select: { external_id: true, subtopic_code: true } },
            },
          },
        },
      },
    },
  });
  for (const a of attempts) {
    const ids = a.attempt_questions.map((q) => q.question_version_id);
    if (new Set(ids).size !== ids.length) {
      add(`attempt ${a.id.slice(0, 8)} (${a.user.email}): ${ids.length - new Set(ids).size} versi soal berulang`);
    }
    const seen = new Map();
    for (const q of a.attempt_questions) {
      // Soal figural berbagi kalimat instruksi yang sama; pembedanya adalah gambar.
      const v = q.question_version;
      const k = v.question.subtopic_code === "TIU-FIGURAL" ? `figural:${v.image_url ?? ""}` : norm(v.stem);
      if (seen.has(k)) {
        add(`attempt ${a.id.slice(0, 8)} (${a.user.email}): stem sama muncul lagi (${v.question.external_id})`);
      } else seen.set(k, true);
    }
  }

  console.log(`\nPaket: ${packages.length}, soal terhubung: ${allLinks.length}, attempt: ${attempts.length}`);
  if (problems.length === 0) {
    console.log("HASIL: tidak ada soal duplikat dan tidak ada masalah struktur.");
    return;
  }
  console.log(`HASIL: ${problems.length} masalah ditemukan:`);
  problems.forEach((p) => console.log(" ✖", p));
  process.exitCode = 1;
}

main()
  .catch((e) => { console.error("Gagal audit:", e.message); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
