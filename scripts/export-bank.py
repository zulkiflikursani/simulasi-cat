#!/usr/bin/env python3
"""
Ekspor bank soal kanonis menjadi berkas yang dibutuhkan SPEC bab 17:
- bank-soal/import-staging.csv  : hasil flatten untuk import CAT (pemetaan PRD bab 8)
- bank-soal/answer-audit.csv    : rekonsiliasi kunci, skor, dan pembahasan

Jalankan setelah generator dan validator:
    python3 scripts/export-bank.py
"""

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BANK_DIR = ROOT / "bank-soal" / "gen"
IMPORT_OUT = ROOT / "bank-soal" / "import-staging.csv"
AUDIT_OUT = ROOT / "bank-soal" / "answer-audit.csv"

LETTERS = list("ABCDE")

IMPORT_FIELDS = [
    "external_id", "category", "subtopic_code", "package_code", "package_position",
    "question_type", "cognitive_level", "difficulty", "stem",
    "option_a", "option_b", "option_c", "option_d", "option_e",
    "correct_option", "score_a", "score_b", "score_c", "score_d", "score_e",
    "explanation", "fast_track_json", "option_rationales_json", "source_refs_json",
    "image_url", "image_alt_text", "author", "reviewer", "review_status", "version", "tags",
]

AUDIT_FIELDS = [
    "external_id", "package_code", "package_position", "category", "subtopic_code",
    "question_type", "key_letter", "key_text", "key_score", "max_score",
    "option_count", "score_set", "rationale_set", "explanation_chars", "audit_status",
]


def tags_for(record):
    tags = [record["subtopic_code"].lower(), record["cognitive_level"].lower(), record["difficulty"].lower()]
    if record.get("image_url"):
        tags.append("figural")
    return ";".join(tags)


def main():
    files = sorted(BANK_DIR.glob("*.json"))
    records = [json.loads(p.read_text(encoding="utf-8")) for p in files]
    records.sort(key=lambda r: (r["package_code"], r["package_position"]))

    with IMPORT_OUT.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=IMPORT_FIELDS)
        writer.writeheader()
        for r in records:
            key = r["answer_key"]
            row = {
                "external_id": r["external_id"],
                "category": r["category"],
                "subtopic_code": r["subtopic_code"],
                "package_code": r["package_code"],
                "package_position": r["package_position"],
                "question_type": r["question_type"],
                "cognitive_level": r["cognitive_level"],
                "difficulty": r["difficulty"],
                "stem": r["stem"],
                "correct_option": key.get("correct_option", ""),
                "explanation": r["explanation"],
                "fast_track_json": json.dumps(r["fast_track"], ensure_ascii=False),
                "option_rationales_json": json.dumps(r.get("option_rationales", {}), ensure_ascii=False),
                "source_refs_json": json.dumps(r.get("source_refs", []), ensure_ascii=False),
                "image_url": r.get("image_url", ""),
                "image_alt_text": r.get("image_alt_text", ""),
                "author": r["author"],
                "reviewer": r["reviewer"],
                "review_status": r["review_status"],
                "version": r["version"],
                "tags": tags_for(r),
            }
            for letter in LETTERS:
                row[f"option_{letter.lower()}"] = r["options"][letter]
                row[f"score_{letter.lower()}"] = key.get(f"score_{letter.lower()}", "")
            writer.writerow(row)

    with AUDIT_OUT.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=AUDIT_FIELDS)
        writer.writeheader()
        for r in records:
            key = r["answer_key"]
            if r["question_type"] == "SINGLE_CHOICE":
                letter = key["correct_option"]
                key_text = r["options"][letter]
                key_score = ""
                max_score = ""
                scores = ""
                rationales = ""
                status = "OK" if key_text.strip() and key_text.strip() != "—" else "PERIKSA"
            else:
                scores_list = [key[f"score_{l.lower()}"] for l in LETTERS]
                letter = LETTERS[scores_list.index(5)]
                key_text = r["options"][letter]
                key_score = 5
                max_score = max(scores_list)
                scores = "|".join(str(s) for s in scores_list)
                rationales = "|".join(r["option_rationales"][l].split(":")[0] for l in LETTERS)
                status = "OK" if sorted(scores_list) == [1, 2, 3, 4, 5] else "PERIKSA"
            writer.writerow({
                "external_id": r["external_id"],
                "package_code": r["package_code"],
                "package_position": r["package_position"],
                "category": r["category"],
                "subtopic_code": r["subtopic_code"],
                "question_type": r["question_type"],
                "key_letter": letter,
                "key_text": key_text,
                "key_score": key_score,
                "max_score": max_score,
                "option_count": len(r["options"]),
                "score_set": scores,
                "rationale_set": rationales,
                "explanation_chars": len(r["explanation"]),
                "audit_status": status,
            })

    print(f"OK {len(records)} record")
    print(f"Import staging: {IMPORT_OUT}")
    print(f"Answer audit  : {AUDIT_OUT}")


if __name__ == "__main__":
    main()
