#!/usr/bin/env python3
"""
Generator bank soal 1.000 record sesuai BANK-SOAL-1000-HOTS-SPEC.md.

Prinsip penting (perbaikan dari versi lama):
- Kunci jawaban DITURUNKAN dari isi opsi. Opsi benar dipindahkan ke huruf target
  untuk keseimbangan; kunci tidak pernah ditimpa tanpa memindahkan opsi.
- Skor TKP dinormalkan menjadi permutasi 1-5 dan alasan per opsi mengikuti skor.
- Kuota subtopik mengikuti SPEC bab 4 dan komposisi paket 20/20/10.
- Soal figural memiliki berkas SVG nyata + alt text.

Output: bank-soal/gen/*.json, bank-soal/BANK-SOAL-1000-HOTS-MANIFEST.csv,
assets/figural/*.svg
"""

import csv
import json
import random
import re
from pathlib import Path

from content.twk import TWK_CASES, CONTEXTS
from content.tkp_integritas import TKP_INTEGRITAS
from content.tkp_pelayanan import TKP_PELAYANAN
from content.tkp_kerjasama import TKP_KERJASAMA
from content.tkp_etos import TKP_ETOS
from content.tkp_keputusan import TKP_KEPUTUSAN
from content.tkp_teknologi import TKP_TEKNOLOGI
from content.bacaan_a import BACAAN_A
from content.bacaan_b import BACAAN_B
from content.bacaan_c import BACAAN_C
from content.bacaan_d import BACAAN_D
from content.bacaan_e import BACAAN_E

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "bank-soal" / "gen"
MANIFEST = ROOT / "bank-soal" / "BANK-SOAL-1000-HOTS-MANIFEST.csv"
FIG = ROOT / "assets" / "figural"

PACKAGES = [f"HOTS-050-T{i:02d}" for i in range(1, 21)]
LETTERS = list("ABCDE")

TWK_QUOTA = [("TWK-NAS", 60), ("TWK-PAN", 70), ("TWK-UUD", 90), ("TWK-BTK", 40),
             ("TWK-PKN", 40), ("TWK-PEMDA", 60), ("TWK-TANTANGAN", 40)]
TIU_QUOTA = [("TIU-ANALOGI", 40), ("TIU-SILOGISME", 50), ("TIU-MAKNA", 30),
             ("TIU-BACAAN", 80), ("TIU-DERET", 50), ("TIU-ARITMATIKA", 40),
             ("TIU-PROPORSI", 25), ("TIU-DATA", 25), ("TIU-FIGURAL", 60)]
TKP_QUOTA = [("TKP-INTEGRITAS", 40), ("TKP-PELAYANAN", 40), ("TKP-KERJASAMA", 35),
             ("TKP-ETOS", 35), ("TKP-KEPUTUSAN", 30), ("TKP-TEKNOLOGI", 20)]

TKP_POOL = {
    "TKP-INTEGRITAS": TKP_INTEGRITAS,
    "TKP-PELAYANAN": TKP_PELAYANAN,
    "TKP-KERJASAMA": TKP_KERJASAMA,
    "TKP-ETOS": TKP_ETOS,
    "TKP-KEPUTUSAN": TKP_KEPUTUSAN,
    "TKP-TEKNOLOGI": TKP_TEKNOLOGI,
}

BACAAN = BACAAN_A + BACAAN_B + BACAAN_C + BACAAN_D + BACAAN_E

FT_TEMPLATE = {
    "TWK": {
        "rule_or_formula": "Checklist LIMA: Legalitas, Institusi, Margin/proporsionalitas, Akuntabilitas.",
        "elimination": "Buang opsi yang hanya menyebut tujuan atau wewenang tanpa dasar, proporsi, dan akuntabilitas.",
        "traps": ["Menganggap tujuan baik membuat segala cara sah.",
                  "Memilih opsi paling absolut tanpa memeriksa kewenangan."],
        "check_10_detik": "Apakah opsi terpilih menyebut dasar, batas, dan pertanggungjawaban sekaligus?",
    },
    "TKP": {
        "rule_or_formula": "Rubrik LIMA untuk TKP: legalitas, integritas, manfaat, prosedur, tindak lanjut.",
        "elimination": "Buang opsi yang melanggar integritas, melompati prosedur, atau menghindari tanggung jawab.",
        "traps": ["Memilih opsi yang terdengar tegas tetapi melanggar prosedur.",
                  "Memilih 'menyerahkan kepada atasan' tanpa tindak lanjut."],
        "check_10_detik": "Apakah opsi terpilih jujur, prosedural, dan menuntaskan masalah?",
    },
}

# ---------------------------------------------------------------- utilitas


def letter_plan():
    """8 huruf A-E per paket untuk 40 soal pilihan ganda (SPEC 6.3)."""
    plan = LETTERS * 8
    random.shuffle(plan)
    return plan


def tkp_letter_plan():
    """2 huruf A-E per paket untuk opsi berskor 5 (SPEC 6.3)."""
    plan = LETTERS * 2
    random.shuffle(plan)
    return plan


def pad_distractors(correct_text, distractors):
    """Pastikan selalu ada 4 pengecoh yang masuk akal dan tidak sama dengan kunci."""
    result = []
    seen = {correct_text}
    for d in distractors:
        if d not in seen:
            seen.add(d)
            result.append(d)
    numbers = re.findall(r"-?\d+(?:[.,]\d+)?", correct_text)
    extra = []
    if numbers:
        base = float(numbers[-1].replace(",", "."))
        formatted_as_rupiah = correct_text.strip().startswith("Rp")
        formatted_as_percent = correct_text.strip().endswith("%")
        for delta in (1, 2, 3, 5, 10, 20):
            for sign in (1, -1):
                value = base + sign * delta
                if value <= 0:
                    continue
                if formatted_as_rupiah:
                    text = f"Rp{int(value)}"
                elif formatted_as_percent:
                    text = f"{round(value, 1)}%"
                elif float(base).is_integer() and float(value).is_integer():
                    text = str(int(value))
                else:
                    text = str(round(value, 1))
                extra.append(text)
    extra += [
        "Tidak ada data yang mendukung pilihan tersebut",
        "Pernyataan tersebut tidak relevan dengan pertanyaan",
        "Tidak dapat disimpulkan dari informasi yang diberikan",
        "Semua pilihan lain memiliki makna yang sama",
    ]
    for candidate in extra:
        if len(result) >= 4:
            break
        if candidate not in seen and candidate != correct_text:
            seen.add(candidate)
            result.append(candidate)
    if len(result) < 4:
        filler = 1
        while len(result) < 4:
            candidate = f"Kesimpulan alternatif {filler}"
            if candidate not in seen:
                seen.add(candidate)
                result.append(candidate)
            filler += 1
    return result[:4]


def place_options(correct_text, distractors, target_letter):
    """Letakkan teks benar pada huruf target; kembalikan options + kunci."""
    others = [l for l in LETTERS if l != target_letter]
    distractors = pad_distractors(correct_text, list(distractors))
    random.shuffle(distractors)
    options = {}
    options[target_letter] = correct_text
    for letter, text in zip(others, distractors):
        options[letter] = text
    return {l: options[l] for l in LETTERS}, target_letter


def normalize_scores(scores):
    """Jadikan skor permutasi 1-5 dengan urutan peringkat dipertahankan."""
    order = sorted(range(5), key=lambda i: (-scores[i], i))
    result = [0] * 5
    for rank, idx in enumerate(order):
        result[idx] = 5 - rank
    return result


def place_tkp(options, scores, rationales, explanation, target_letter):
    """Opsi berskor 5 ditempatkan pada huruf target; skor & alasan ikut berpindah."""
    scores = normalize_scores(scores)
    idx5 = scores.index(5)
    rest = [i for i in range(5) if i != idx5]
    random.shuffle(rest)
    remaining_letters = [l for l in LETTERS if l != target_letter]
    mapping = {target_letter: idx5}
    for letter, idx in zip(remaining_letters, rest):
        mapping[letter] = idx
    opts = {l: options[mapping[l]] for l in LETTERS}
    scr = {l: scores[mapping[l]] for l in LETTERS}
    rat = {l: rationales[mapping[l]] for l in LETTERS}
    # selaraskan label "Skor N:" pada alasan dengan skor hasil normalisasi
    rat = {l: re.sub(r"^Skor \d+:", f"Skor {scr[l]}:", rat[l]) for l in LETTERS}
    return opts, {f"score_{l.lower()}": scr[l] for l in LETTERS}, rat, mapping


def instantiate(text, ctx):
    out = text
    for key, value in ctx.items():
        out = out.replace("{" + key + "}", value)
    return out


# ---------------------------------------------------------------- TIU pool

ANALOGI_POOL = [
    {"a": "Jari", "b": "Tangan", "c": "Kelopak", "ans": "Bunga", "rel": "bagian-keutuhan",
     "dis": ["Daun", "Taman", "Serbuk", "Akar"]},
    {"a": "Stetoskop", "b": "Pemeriksaan", "c": "Termometer", "ans": "Pengukuran suhu", "rel": "alat-fungsi",
     "dis": ["Dokter", "Rumah sakit", "Obat", "Pasien"]},
    {"a": "Pahat", "b": "Kayu", "c": "Kuas", "ans": "Kanvas", "rel": "alat-objek",
     "dis": ["Cat", "Pelukis", "Galeri", "Pigmen"]},
    {"a": "Hakim", "b": "Pengadilan", "c": "Guru", "ans": "Sekolah", "rel": "profesi-tempat kerja",
     "dis": ["Murid", "Buku", "Pelajaran", "Kurikulum"]},
    {"a": "Hujan", "b": "Basah", "c": "Api", "ans": "Panas", "rel": "sebab-akibat",
     "dis": ["Asap", "Kayu", "Kompor", "Arang"]},
    {"a": "Benih", "b": "Tumbuhan", "c": "Telur", "ans": "Hewan", "rel": "tahap proses",
     "dis": ["Sarang", "Kandang", "Pakan", "Bulu"]},
    {"a": "Merah", "b": "Bahaya", "c": "Putih", "ans": "Kesucian", "rel": "simbol-makna",
     "dis": ["Bendera", "Kapas", "Terang", "Bersih"]},
    {"a": "Hangat", "b": "Panas", "c": "Dingin", "ans": "Beku", "rel": "intensitas",
     "dis": ["Angin", "Salju", "Air", "Musim"]},
    {"a": "Pena", "b": "Menulis", "c": "Gunting", "ans": "Memotong", "rel": "alat-fungsi",
     "dis": ["Kertas", "Kain", "Tajam", "Penjahit"]},
    {"a": "Roda", "b": "Kendaraan", "c": "Sayap", "ans": "Pesawat", "rel": "bagian-keutuhan",
     "dis": ["Burung", "Angin", "Bandara", "Mesin"]},
    {"a": "Koki", "b": "Dapur", "c": "Petani", "ans": "Sawah", "rel": "profesi-tempat kerja",
     "dis": ["Padi", "Cangkul", "Panen", "Desa"]},
    {"a": "Kunci", "b": "Pintu", "c": "Sandi", "ans": "Akun", "rel": "alat-objek",
     "dis": ["Komputer", "Internet", "Data", "Surel"]},
    {"a": "Gempa", "b": "Kerusakan", "c": "Kekeringan", "ans": "Gagal panen", "rel": "sebab-akibat",
     "dis": ["Hujan", "Irigasi", "Pupuk", "Sawah"]},
    {"a": "Kata", "b": "Kalimat", "c": "Nada", "ans": "Lagu", "rel": "bagian-keutuhan",
     "dis": ["Musik", "Alat musik", "Penyanyi", "Lirik"]},
    {"a": "Dokter", "b": "Mendiagnosis", "c": "Auditor", "ans": "Memeriksa", "rel": "profesi-tindakan",
     "dis": ["Laporan", "Kantor", "Anggaran", "Pajak"]},
    {"a": "Peta", "b": "Wilayah", "c": "Grafik", "ans": "Data", "rel": "representasi-objek",
     "dis": ["Angka", "Kertas", "Komputer", "Laporan"]},
    {"a": "Besi", "b": "Karat", "c": "Kayu", "ans": "Lapuk", "rel": "objek-perubahan",
     "dis": ["Pohon", "Hutan", "Perabot", "Paku"]},
    {"a": "Nelayan", "b": "Laut", "c": "Penambang", "ans": "Tambang", "rel": "profesi-tempat kerja",
     "dis": ["Batu", "Alat berat", "Gua", "Mineral"]},
    {"a": "Pucat", "b": "Sakit", "c": "Berkeringat", "ans": "Kelelahan", "rel": "gejala-kondisi",
     "dis": ["Olahraga", "Air", "Panas", "Istirahat"]},
    {"a": "Layar", "b": "Film", "c": "Panggung", "ans": "Pertunjukan", "rel": "tempat-isi",
     "dis": ["Penonton", "Tiket", "Aktor", "Gedung"]},
]

SILOGISME_FORMS = [
    ("Semua {g1} yang {k} menguasai {s}. Sebagian {g2} adalah {g1} yang {k}.",
     "Sebagian {g2} menguasai {s}.",
     ["Semua {g2} menguasai {s}.", "Sebagian {g2} tidak menguasai {s}.",
      "Semua {g1} yang {k} adalah {g2}.", "Sebagian {g2} tidak termasuk {g1}."],
     "Silogisme semua A adalah B; sebagian C adalah A, maka sebagian C adalah B."),
    ("Tidak ada {g1} yang {k} yang mengabaikan {s}. Semua peserta {g2} adalah {g1} yang {k}.",
     "Tidak ada peserta {g2} yang mengabaikan {s}.",
     ["Semua peserta {g2} mengabaikan {s}.", "Sebagian peserta {g2} mengabaikan {s}.",
      "Semua yang tidak mengabaikan {s} adalah peserta {g2}.", "Sebagian {g1} bukan peserta {g2}."],
     "Premis negatif universal: bila tidak ada A yang B, maka A mana pun bukan B."),
    ("Semua {g1} yang {k} wajib mengikuti {s}. Sebagian {g2} belum mengikuti {s}.",
     "Sebagian {g2} bukan {g1} yang {k}.",
     ["Semua {g2} wajib mengikuti {s}.", "Sebagian {g1} yang {k} belum mengikuti {s}.",
      "Tidak ada {g2} yang wajib mengikuti {s}.", "Semua {g2} adalah {g1} yang {k}."],
     "Bila semua A wajib B dan sebagian C belum B, maka sebagian C bukan A."),
    ("Semua {g1} di unit {u} menggunakan {s}. Rina bekerja di unit {u} sebagai {g1}.",
     "Rina menggunakan {s}.",
     ["Rina tidak menggunakan {s}.", "Semua pengguna {s} bekerja di unit {u}.",
      "Sebagian {g1} di unit {u} tidak menggunakan {s}.", "Rina bukan {g1}."],
     "Modus ponens pada himpunan: anggota kelompok mewarisi sifat kelompok."),
    ("Jika {s} tidak lengkap, berkas {g2} tidak diproses. Berkas {g2} hari ini diproses.",
     "{s} pada berkas tersebut lengkap.",
     ["{s} pada berkas tersebut tidak lengkap.", "Semua berkas {g2} ditolak.",
      "Berkas {g2} diproses meski {s} tidak lengkap.", "Tidak dapat disimpulkan apa pun."],
     "Modus tollens: bila P maka Q; Q salah berarti P salah; Q benar tidak membuktikan P, "
     "kecuali dinyatakan sebagai syarat tunggal seperti pada premis."),
    ("Semua {g1} yang bertugas di {u} memahami {s}. Sebagian {g2} bertugas di {u}.",
     "Sebagian {g2} memahami {s} bila mereka {g1}.",
     ["Semua {g2} memahami {s}.", "Sebagian {g2} tidak memahami {s}.",
      "Semua yang memahami {s} bertugas di {u}.", "Tidak ada {g2} yang memahami {s}."],
     "Perhatikan batas kuantifier: hanya sebagian dan hanya bila termasuk {g1}."),
]

SILOGISME_VARIANTS = [
    {"g1": "analis", "g2": "peserta pelatihan", "k": "lulus sertifikasi", "s": "analisis data", "u": "direktorat data"},
    {"g1": "petugas", "g2": "pegawai baru", "k": "menyelesaikan induksi", "s": "prosedur layanan", "u": "layanan publik"},
    {"g1": "auditor", "g2": "tim proyek", "k": "tersertifikasi", "s": "standar pengendalian", "u": "inspektorat"},
    {"g1": "penyuluh", "g2": "kelompok tani", "k": "terlatih", "s": "pengendalian hama", "u": "dinas pertanian"},
    {    "g1": "operator", "g2": "staf teknis", "k": "lulus uji kompetensi", "s": "protokol keselamatan", "u": "unit pemeliharaan"},
    {"g1": "penilai", "g2": "pengusul", "k": "mengikuti bimbingan teknis", "s": "kriteria penilaian", "u": "unit layanan pengadaan"},
    {"g1": "perawat", "g2": "mahasiswa praktik", "k": "lulus orientasi", "s": "prosedur keselamatan pasien", "u": "rumah sakit daerah"},
    {"g1": "pengelola", "g2": "petugas loket", "k": "mengikuti pelatihan data", "s": "perlindungan data pribadi", "u": "unit transformasi digital"},
    {"g1": "arsiparis", "g2": "staf sekretariat", "k": "tersertifikasi", "s": "tata kelola arsip", "u": "pusat arsip daerah"},
    {"g1": "pemeriksa", "g2": "bendahara", "k": "lulus pelatihan pengawasan", "s": "prosedur verifikasi", "u": "inspektorat daerah"},
]

MAKNA_ITEMS = [
    {"kalimat": "Semua pegawai yang terlambat lebih dari tiga kali akan menerima surat peringatan.",
     "pertanyaan": "Asumsi yang paling tepat dari pernyataan tersebut adalah ...",
     "ans": "Pegawai mengetahui ketentuan keterlambatan yang berlaku",
     "dis": ["Semua pegawai sering terlambat", "Surat peringatan diberikan kepada semua pegawai",
             "Pegawai baru tidak dikenai ketentuan", "Keterlambatan tidak pernah dicatat"],
     "why": "Agar ketentuan dapat dijalankan adil, pegawai perlu mengetahui aturan yang mengikatnya."},
    {"kalimat": "Pelayanan daring hanya efektif bila masyarakat memiliki akses internet yang memadai.",
     "pertanyaan": "Pernyataan tersebut paling tepat berfungsi sebagai ...",
     "ans": "Syarat yang membatasi keberhasilan kebijakan",
     "dis": ["Simpulan akhir penulis", "Bukti empiris penelitian", "Contoh kasus lapangan", "Sanggahan terhadap data"],
     "why": "Kalimat bersifat bersyarat ('hanya bila'), sehingga berfungsi sebagai syarat, bukan simpulan."},
    {"kalimat": "Anggaran pelatihan dipangkas, sehingga jumlah pegawai bersertifikat menurun.",
     "pertanyaan": "Hubungan antarbagian kalimat tersebut adalah ...",
     "ans": "Sebab dan akibat",
     "dis": ["Syarat dan pengecualian", "Perbandingan dua hal", "Pertentangan", "Pengulangan makna"],
     "why": "Kata 'sehingga' menandai hubungan sebab-akibat."},
    {"kalimat": "Meskipun jumlah keluhan menurun, waktu penyelesaian layanan justru bertambah.",
     "pertanyaan": "Kata 'meskipun' pada kalimat tersebut menandai ...",
     "ans": "Pertentangan dengan harapan umum",
     "dis": ["Sebab-akibat langsung", "Penegasan kesimpulan", "Perincian contoh", "Penambahan informasi setara"],
     "why": "Konjungsi 'meskipun' menandai konsesi atau pertentangan."},
    {"kalimat": "Program ini berhasil karena partisipasi warga, bukan karena besarnya anggaran.",
     "pertanyaan": "Simpulan yang paling didukung kalimat tersebut adalah ...",
     "ans": "Besarnya anggaran bukan penentu utama keberhasilan program",
     "dis": ["Anggaran program sangat kecil", "Warga menolak anggaran besar",
             "Program gagal karena anggaran", "Partisipasi warga tidak terukur"],
     "why": "Kalimat menegaskan faktor penentu adalah partisipasi, bukan anggaran."},
    {"kalimat": "Semua laporan yang disetujui telah melalui verifikasi, tetapi tidak semua laporan terverifikasi disetujui.",
     "pertanyaan": "Kesimpulan yang pasti benar adalah ...",
     "ans": "Ada laporan terverifikasi yang tidak disetujui",
     "dis": ["Semua laporan terverifikasi disetujui", "Tidak ada laporan yang disetujui",
             "Semua laporan belum terverifikasi", "Verifikasi tidak diperlukan"],
     "why": "Pernyataan kedua menyatakan tidak semua laporan terverifikasi disetujui, jadi ada yang tidak disetujui."},
    {"kalimat": "Kenaikan tarif angkutan umum tidak diikuti perbaikan layanan, sehingga sebagian penumpang beralih ke kendaraan pribadi.",
     "pertanyaan": "Informasi yang paling melemahkan pernyataan tersebut adalah ...",
     "ans": "Sebagian besar penumpang tetap memakai angkutan umum meski layanan belum membaik",
     "dis": ["Tarif angkutan umum naik", "Layanan angkutan umum belum membaik",
             "Kendaraan pribadi bertambah di jalan", "Pemerintah mengevaluasi tarif"],
     "why": "Bila mayoritas penumpang tetap memakai angkutan umum, klaim peralihan melemah."},
    {"kalimat": "Pegawai yang mengikuti pelatihan mencatat kesalahan layanan lebih rendah daripada yang tidak mengikuti.",
     "pertanyaan": "Asumsi yang diperlukan agar kesimpulan kausal dapat diambil adalah ...",
     "ans": "Kelompok pembanding memiliki karakteristik awal yang sebanding",
     "dis": ["Pelatihan selalu mahal", "Semua pegawai mengikuti pelatihan",
             "Kesalahan layanan tidak pernah dicatat", "Pelatihan berlangsung singkat"],
     "why": "Perbandingan kausal memerlukan kelompok yang sebanding agar tidak bias seleksi."},
    {"kalimat": "Kebijakan pengurangan plastik berhasil di kota besar, sehingga layak diterapkan di seluruh daerah.",
     "pertanyaan": "Kelemahan penalaran tersebut adalah ...",
     "ans": "Menggeneralisasi hasil satu konteks tanpa memeriksa perbedaan kondisi",
     "dis": ["Menggunakan data terlalu banyak", "Menolak partisipasi warga",
             "Mengabaikan biaya pengawasan", "Menyebut kota besar secara berlebihan"],
     "why": "Keberhasilan di satu konteks tidak otomatis berlaku di konteks dengan kapasitas berbeda."},
    {"kalimat": "Warga menilai layanan cepat karena formulirnya singkat, padahal percepatan terjadi karena penambahan petugas.",
     "pertanyaan": "Kekeliruan penilaian warga tersebut adalah ...",
     "ans": "Mengaitkan sebab yang salah pada akibat yang diamati",
     "dis": ["Mengabaikan kepuasan warga", "Menolak formulir baru",
             "Mengukur waktu terlalu rinci", "Membandingkan dua layanan berbeda"],
     "why": "Warga mengaitkan percepatan dengan formulir singkat, bukan faktor sebenarnya (jumlah petugas)."},
]

MAKNA_VARIANTS = ["di unit pelayanan", "pada program prioritas", "di kantor daerah"]


def gen_analogi(n, level, diff):
    pool = ANALOGI_POOL
    item = pool[n % len(pool)]
    reverse = (n // len(pool)) % 2 == 1
    if not reverse:
        stem = f"{item['a']} : {item['b']} :: {item['c']} : ..."
        correct = item["ans"]
        distractors = item["dis"]
        why = f"Relasi {item['rel'].replace('-', '–')}: {item['a']} berkaitan dengan {item['b']}; " \
              f"maka {item['c']} berkaitan dengan {item['ans']}."
    else:
        stem = f"{item['c']} : {item['ans']} :: {item['a']} : ..."
        correct = item["b"]
        distractors = [d for d in ["Bagian", "Alat", "Tempat", "Proses", "Pelaku"] if d != item["b"]][:4]
        why = f"Relasi dibalik tetapi tetap {item['rel'].replace('-', '–')}: {item['c']} berkaitan dengan " \
              f"{item['ans']}; maka {item['a']} berkaitan dengan {item['b']}."
    return {
        "stem": stem, "correct": correct, "distractors": distractors, "explanation": why,
        "fast_track": {
            "time_target_seconds": 45 if diff == "EASY" else 60,
            "steps": ["Ubah pasangan awal menjadi kalimat relasi.", "Cari pasangan dengan relasi yang sama.",
                      "Uji relasi pada kedua arah."],
            "rule_or_formula": f"Relasi {item['rel']} harus berlaku konsisten pada kedua pasangan.",
            "elimination": "Buang opsi yang hanya mirip secara makna tetapi tidak memenuhi relasi yang sama.",
            "traps": ["Membalik arah relasi.", "Terpikat kesamaan bentuk kata."],
            "check_10_detik": "Bacakan kalimat relasi untuk pasangan baru; apakah sejenis dengan pasangan awal?",
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 3.1", "BANK-SOAL-1000-HOTS-SPEC.md bab 4.3"],
    }


def gen_silogisme(n, level, diff):
    form = SILOGISME_FORMS[n % len(SILOGISME_FORMS)]
    variant = SILOGISME_VARIANTS[(n // len(SILOGISME_FORMS)) % len(SILOGISME_VARIANTS)]
    if n >= len(SILOGISME_FORMS) * len(SILOGISME_VARIANTS):
        variant = dict(variant, u=variant["u"] + " wilayah " + str(n))
    stem = form[0].format(**variant)
    correct = form[1].format(**variant)
    distractors = [d.format(**variant) for d in form[2]]
    return {
        "stem": f"{stem} Simpulan yang paling tepat adalah ...",
        "correct": correct,
        "distractors": distractors,
        "explanation": form[3].format(**variant) + f" Karena itu simpulan '{correct}' yang dapat dipertanggungjawabkan.",
        "fast_track": {
            "time_target_seconds": 75,
            "steps": ["Tandai kuantifier setiap premis (semua/sebagian/tidak ada).",
                      "Gambar irisan dua kelompok pada premis.",
                      "Pilih simpulan yang tidak melampaui informasi premis."],
            "rule_or_formula": "Semua A adalah B; sebagian C adalah A -> sebagian C adalah B.",
            "elimination": "Buang simpulan yang membalik 'semua' atau menambahkan informasi negatif baru.",
            "traps": ["Membalik kuantifier.", "Menyimpulkan 'sebagian tidak' dari 'sebagian adalah'."],
            "check_10_detik": "Apakah setiap kata pada simpulan sudah ada dukungannya di premis?",
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 3.2", "BANK-SOAL-1000-HOTS-SPEC.md bab 4.3"],
    }


def gen_makna(n, level, diff):
    item = MAKNA_ITEMS[n % len(MAKNA_ITEMS)]
    variant = MAKNA_VARIANTS[(n // len(MAKNA_ITEMS)) % len(MAKNA_VARIANTS)]
    return {
        "stem": f"Bacalah pernyataan berikut: \"{item['kalimat']}\" (konteks: {variant}). {item['pertanyaan']}",
        "correct": item["ans"],
        "distractors": item["dis"],
        "explanation": item["why"],
        "fast_track": {
            "time_target_seconds": 60,
            "steps": ["Tandai kata penghubung dan kuantifier.", "Tentukan fungsi kalimat: premis, simpulan, atau asumsi.",
                      "Pilih opsi yang tidak menambah informasi baru."],
            "rule_or_formula": "Asumsi = syarat tersirat yang diperlukan agar pernyataan dapat dijalankan.",
            "elimination": "Buang opsi yang merupakan simpulan langsung atau terlalu spesifik.",
            "traps": ["Menjawab dengan pengetahuan umum di luar teks.", "Menukar sebab dan akibat."],
            "check_10_detik": "Apakah opsi terpilih benar-benar tersirat, bukan ditambahkan?",
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 3.3", "BANK-SOAL-1000-HOTS-SPEC.md bab 4.3"],
    }


def gen_deret(n, level, diff):
    pattern = n % 5
    k = n // 5
    if pattern == 0:
        start = 3 + k
        d1 = 4 + (k % 5)
        d2 = 3 + (k % 4)
        seq = [start]
        for i in range(4):
            seq.append(seq[-1] + d1 + i * d2)
        diffs = [seq[i + 1] - seq[i] for i in range(4)]
        nxt = diffs[-1] + d2
        ans = seq[-1] + nxt
        why = f"Selisih: {', '.join(map(str, diffs))}. Selisih kedua tetap {d2}. " \
              f"Selisih berikutnya {nxt}, sehingga {seq[-1]} + {nxt} = {ans}."
    elif pattern == 1:
        a = 2 + k
        r = 2 + (k % 2)
        seq = [a * (r ** i) for i in range(4)]
        ans = a * (r ** 4)
        why = f"Setiap suku dikalikan {r}: {', '.join(map(str, seq))} -> {ans}."
    elif pattern == 2:
        base = 2 + k
        seq = [base * (i + 1) ** 2 for i in range(4)]
        ans = base * 25
        why = f"Pola suku ke-n = {base} x n^2, sehingga suku kelima = {base} x 25 = {ans}."
    elif pattern == 3:
        a = 5 + k
        d = 3 + (k % 4)
        seq = [a + i * d for i in range(4)]
        ans = a + 4 * d
        why = f"Deret aritmetika dengan beda {d}: {', '.join(map(str, seq))} -> {ans}."
    else:
        a = 4 + k
        seq = [a, a + 6, a + 18, a + 38]
        ans = a + 38 + 26
        why = f"Selisih bertambah 6 setiap langkah: 6, 12, 20, 26. Maka {seq[-1]} + 26 = {ans}."
    distractors = unique_numbers(ans, [1, -1, 2, -2, 5, -5, 10, -10, 20])
    return {
        "stem": f"Perhatikan deret berikut: {', '.join(map(str, seq))}, ... Suku berikutnya adalah ...",
        "correct": str(ans), "distractors": [str(d) for d in distractors], "explanation": why,
        "fast_track": {
            "time_target_seconds": 90,
            "steps": ["Tulis selisih antarsuku.", "Periksa selisih kedua atau rasio.",
                      "Terapkan pola yang konsisten pada suku terakhir."],
            "rule_or_formula": "Selisih kedua konstan -> deret kuadratik; rasio tetap -> deret geometri.",
            "elimination": "Buang opsi yang tidak memenuhi pola saat dimasukkan kembali ke deret.",
            "traps": ["Berhenti pada selisih pertama.", "Memilih angka yang 'terlihat masuk akal'."],
            "check_10_detik": "Masukkan jawaban ke deret; apakah selisihnya tetap mengikuti pola?",
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 4.1", "BANK-SOAL-1000-HOTS-SPEC.md bab 4.3"],
    }


def unique_numbers(ans, offsets, count=4):
    result = []
    for off in offsets:
        value = ans + off
        if value > 0 and value not in result:
            result.append(value)
        if len(result) == count:
            break
    return result


def gen_aritmatika(n, level, diff):
    total = 700 + n * 50
    p1 = [40, 45, 50, 60][n % 4]
    frac_num, frac_den = [(2, 3), (1, 2), (3, 4), (3, 5)][n % 4]
    p2 = [60, 70, 75, 80][(n // 4) % 4]
    lulus = int(total * p1 / 100 * frac_num / frac_den * p2 / 100)
    ans = total - lulus
    step1 = int(total * p1 / 100)
    step2 = int(step1 * frac_num / frac_den)
    why = f"Lolos administrasi {total} x {p1}% = {step1}. Lolos kompetensi {step1} x {frac_num}/{frac_den} = {step2}. " \
          f"Lolos akhir {step2} x {p2}% = {lulus}. Tidak lolos = {total} - {lulus} = {ans}."
    distractors = [lulus, total - step1, total - step2, ans + 50, ans - 40]
    distractors = [d for d in distractors if d != ans][:4]
    return {
        "stem": f"Pada suatu seleksi, {total} orang mendaftar. Sebanyak {p1}% lulus seleksi administrasi. "
                f"Dari yang lulus administrasi, {frac_num}/{frac_den} lulus seleksi kompetensi. Dari yang lulus "
                f"kompetensi, {p2}% lulus seleksi akhir. Berapa orang yang TIDAK lulus seleksi akhir?",
        "correct": str(ans), "distractors": [str(d) for d in distractors], "explanation": why,
        "fast_track": {
            "time_target_seconds": 90,
            "steps": ["Terapkan setiap tahap berurutan, bukan persen dari total awal.",
                      "Kalikan hasil tahap sebelumnya dengan pecahan/persen berikutnya.",
                      "Kurangi hasil akhir dari jumlah awal untuk yang tidak lolos."],
            "rule_or_formula": "Lolos akhir = total x p1 x f x p2; Tidak lolos = total - lolos akhir.",
            "elimination": "Buang opsi yang lebih besar dari total atau bukan bilangan bulat.",
            "traps": ["Menghitung persen dari seluruh pendaftar, bukan sisa tahap sebelumnya.",
                      "Membalik urutan tahap."],
            "check_10_detik": "Hasil akhir harus lebih kecil dari total dan konsisten dengan rantai tahap.",
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 4.3", "BANK-SOAL-1000-HOTS-SPEC.md bab 9.1"],
    }


def gen_proporsi(n, level, diff):
    a = 2 + (n % 4)
    b = a + 1 + (n % 3)
    per = 20000 + n * 1000
    total = (a + b) * per
    ans = a * per
    other = b * per
    why = f"Total bagian = {a} + {b} = {a + b}. Nilai per bagian = {total} / {a + b} = {per}. " \
          f"Bagian {a} = {a} x {per} = {ans}."
    distractors = [other, total - ans + per, ans + per, ans - per, total // 2]
    distractors = [d for d in distractors if d != ans][:4]
    return {
        "stem": f"Perbandingan uang A dan B adalah {a} : {b}. Jika jumlah uang keduanya Rp{total}, "
                f"berapa uang A?",
        "correct": f"Rp{ans}", "distractors": [f"Rp{d}" for d in distractors], "explanation": why,
        "fast_track": {
            "time_target_seconds": 75,
            "steps": ["Jumlahkan bagian rasio.", "Hitung nilai per bagian dari total.",
                      "Kalikan nilai per bagian dengan bagian yang ditanya."],
            "rule_or_formula": "Nilai per bagian = total / jumlah bagian rasio.",
            "elimination": "Buang opsi yang bila dijumlahkan dengan pasangannya tidak sama dengan total.",
            "traps": ["Menganggap selisih rasio sama dengan selisih nilai.", "Menjawab bagian yang salah."],
            "check_10_detik": "Apakah A + B pada opsi menghasilkan total yang disebut soal?",
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 4.4", "BANK-SOAL-1000-HOTS-SPEC.md bab 4.3"],
    }


DATA_TABLES = [
    {"judul": "Jumlah layanan selesai per triwulan (dalam ribuan)",
     "kolom": ["Layanan", "TW1", "TW2", "TW3", "TW4"],
     "baris": [["Perizinan", 12, 15, 18, 21], ["Kependudukan", 20, 22, 24, 26], ["Kesehatan", 8, 10, 13, 17]]},
    {"judul": "Keluhan layanan yang masuk per bulan (unit)",
     "kolom": ["Kanal", "Jan", "Feb", "Mar", "Apr"],
     "baris": [["Loket", 120, 110, 95, 90], ["Daring", 60, 75, 70, 65], ["Telepon", 40, 38, 42, 30]]},
    {"judul": "Peserta pelatihan yang lulus uji (orang)",
     "kolom": ["Angkatan", "Peserta", "Lulus", "Tidak lulus"],
     "baris": [["I", 120, 90, 30], ["II", 150, 120, 30], ["III", 180, 153, 27]]},
    {"judul": "Realisasi anggaran program (juta rupiah)",
     "kolom": ["Program", "Pagu", "Realisasi", "Sisa"],
     "baris": [["Pelatihan", 800, 640, 160], ["Pendampingan", 500, 450, 50], ["Monitoring", 300, 210, 90]]},
    {"judul": "Waktu penyelesaian layanan (hari kerja)",
     "kolom": ["Jenis", "Target", "Tahun lalu", "Tahun ini"],
     "baris": [["Izin usaha", 5, 9, 6], ["KTP", 3, 4, 3], ["Izin bangunan", 10, 14, 11]]},
]


def gen_data(n, level, diff):
    table = DATA_TABLES[n % len(DATA_TABLES)]
    q_index = (n // len(DATA_TABLES)) % 5
    rows = table["baris"]
    head = " | ".join(table["kolom"]) + "\n" + "\n".join(" | ".join(map(str, r)) for r in rows)
    if q_index == 0:
        row = rows[n % len(rows)]
        vals = row[1:]
        ans = max(vals)
        label = table["kolom"][1 + vals.index(ans)]
        question = f"Pada baris {row[0]}, periode dengan nilai tertinggi adalah {label}. Nilai tertinggi tersebut adalah ..."
        correct = str(ans)
        distractors = [str(v) for v in vals if v != ans]
        distractors += [str(d) for d in unique_numbers(ans, [1, -1, 2, -2, 3], count=4)]
    elif q_index == 1:
        row = rows[(n + 1) % len(rows)]
        first, last = row[1], row[-1]
        ans = last - first
        question = f"Berapa selisih nilai {row[0]} antara periode terakhir dan periode pertama?"
        correct = str(ans)
        distractors = unique_numbers(ans, [1, -1, 2, -2, 3, 5], count=4)
        distractors = [str(d) for d in distractors]
    elif q_index == 2:
        row = rows[(n + 2) % len(rows)]
        first, last = row[1], row[-1]
        ans = round((last - first) / first * 100, 1)
        question = f"Berapa persentase perubahan {row[0]} dari periode pertama ke periode terakhir?"
        correct = f"{ans}%"
        distractors = [f"{round(ans + d, 1)}%" for d in (2.5, -3.0, 5.0, -5.5)]
    elif q_index == 3:
        idx = 1 + ((n + 3) % (len(table["kolom"]) - 1))
        col = [r[idx] for r in rows]
        ans = sum(col)
        question = f"Berapa jumlah nilai kolom {table['kolom'][idx]} untuk seluruh baris pada tabel?"
        correct = str(ans)
        distractors = unique_numbers(ans, [5, -5, 10, -10, 20], count=4)
        distractors = [str(d) for d in distractors]
    else:
        row = rows[(n + 4) % len(rows)]
        vals = row[1:]
        ans = round(sum(vals) / len(vals), 1)
        question = f"Berapa rata-rata nilai {row[0]} pada tabel tersebut?"
        correct = str(ans)
        distractors = [f"{round(ans + d, 1)}" for d in (1.0, -1.5, 2.0, -2.5)]
    return {
        "stem": f"Perhatikan tabel berikut.\n\n{head}\n\n{question}",
        "correct": correct, "distractors": distractors,
        "explanation": f"Dari tabel, {question.lower()} Jawaban yang konsisten dengan data adalah {correct}. "
                       f"Perhitungan dilakukan langsung pada baris/kolom yang diminta tanpa memakai nilai di luar tabel.",
        "fast_track": {
            "time_target_seconds": 90,
            "steps": ["Baca satuan dan periode pada judul tabel.", "Temukan baris/kolom yang diminta.",
                      "Hitung selisih atau perubahan relatif sesuai pertanyaan."],
            "rule_or_formula": "Perubahan relatif = (baru - lama) / lama x 100%.",
            "elimination": "Buang opsi yang jauh dari perkiraan kasar dan opsi dengan satuan berbeda.",
            "traps": ["Memakai nilai baru sebagai penyebut.", "Salah membaca kolom periode."],
            "check_10_detik": "Apakah satuan jawaban sama dengan satuan pada tabel?",
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 4.6", "BANK-SOAL-1000-HOTS-SPEC.md bab 4.3"],
    }


# ---------------------------------------------------------------- figural

POSISI = ["kiri atas", "kanan atas", "kanan bawah", "kiri bawah"]


def figural_svg(external_id, family, seed):
    """Buat SVG nyata untuk soal figural dan kembalikan (path, alt, opsi, benar)."""
    FIG.mkdir(parents=True, exist_ok=True)
    path = FIG / f"{external_id}.svg"
    if family == "rotasi":
        start = seed % 4
        step = 1
        pos = [(start + i * step) % 4 for i in range(5)]
        panels = "".join(
            f'<g transform="translate({20 + (i % 4) * 90},{20 + (i // 4) * 90})">'
            f'<rect x="0" y="0" width="70" height="70" rx="8" fill="#f5f5f4" stroke="#a8a29e"/>'
            f'<circle cx="{18 + (pos[i] % 2) * 34}" cy="{18 + (pos[i] // 2) * 34}" r="9" fill="#b45309"/>'
            f'</g>' for i in range(4))
        panels += ('<g transform="translate(200,20)"><rect x="0" y="0" width="70" height="70" rx="8" '
                   'fill="none" stroke="#a8a29e" stroke-dasharray="4 3"/>'
                   '<text x="35" y="40" font-size="26" text-anchor="middle" fill="#78716c">?</text></g>')
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="290" height="180" viewBox="0 0 290 180">'
               f'<rect width="290" height="180" fill="#ffffff"/>{panels}</svg>')
        correct = POSISI[pos[4]]
        others = [p for p in POSISI if p != correct] + ["tengah kotak"]
        alt = ("Empat kotak berurutan dengan satu titik cokelat yang berpindah satu sudut searah jarum jam "
               f"setiap langkah; langkah kelima ditandai tanda tanya.")
        return path, svg, alt, correct, others, "rotasi 90 derajat searah jarum jam per langkah"
    if family == "cermin":
        shapes = ["lingkaran", "segitiga", "persegi"]
        shape = shapes[seed % 3]
        panels = ""
        for i in range(4):
            x = 20 + i * 90
            cx = 35 if i < 2 else 55
            if shape == "lingkaran":
                el = f'<circle cx="{cx}" cy="35" r="12" fill="#0f766e"/>'
            elif shape == "segitiga":
                el = f'<polygon points="{cx},20 {cx-13},48 {cx+13},48" fill="#0f766e"/>'
            else:
                el = f'<rect x="{cx-12}" y="23" width="24" height="24" fill="#0f766e"/>'
            panels += (f'<g transform="translate({x},20)"><rect width="70" height="70" rx="8" fill="#f5f5f4" '
                       f'stroke="#a8a29e"/>{el}</g>')
        panels += ('<g transform="translate(200,20)"><rect width="70" height="70" rx="8" fill="none" '
                   'stroke="#a8a29e" stroke-dasharray="4 3"/>'
                   '<text x="35" y="42" font-size="26" text-anchor="middle" fill="#78716c">?</text></g>')
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="290" height="120" viewBox="0 0 290 120">'
               f'<rect width="290" height="120" fill="#ffffff"/>{panels}</svg>')
        correct = "kanan"
        alt = (f"Empat kotak berurutan berisi {shape} yang bergeser dari kiri ke kanan; "
               "kotak kelima masih kosong dan ditandai tanda tanya.")
        return path, svg, alt, correct, ["kiri", "tengah", "atas", "bawah"], "pergeseran bertahap ke kanan"
    # family == "jumlah"
    start = 2 + (seed % 3)
    step = 2 + (seed % 2)
    counts = [start + i * step for i in range(5)]
    panels = ""
    for i in range(4):
        dots = "".join(
            f'<circle cx="{14 + (j % 3) * 20}" cy="{16 + (j // 3) * 20}" r="7" fill="#4338ca"/>'
            for j in range(counts[i]))
        panels += (f'<g transform="translate({20 + i * 90},20)"><rect width="70" height="70" rx="8" '
                   f'fill="#f5f5f4" stroke="#a8a29e"/>{dots}</g>')
    panels += ('<g transform="translate(200,20)"><rect width="70" height="70" rx="8" fill="none" '
               'stroke="#a8a29e" stroke-dasharray="4 3"/>'
               '<text x="35" y="42" font-size="26" text-anchor="middle" fill="#78716c">?</text></g>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="290" height="120" viewBox="0 0 290 120">'
           f'<rect width="290" height="120" fill="#ffffff"/>{panels}</svg>')
    correct = str(counts[4])
    distractors = [str(counts[4] + step), str(counts[4] - step), str(counts[4] + start), str(sum(counts[:2]))]
    alt = (f"Empat kotak berisi titik bertambah tetap sebanyak {step} setiap langkah, dimulai dari {start}; "
           "kotak kelima ditandai tanda tanya.")
    return path, svg, alt, correct, distractors, f"jumlah titik bertambah {step} per langkah"


def gen_figural(n, level, diff, external_id):
    family = ["rotasi", "cermin", "jumlah"][n % 3]
    path, svg, alt, correct, distractors, rule = figural_svg(external_id, family, n)
    path.write_text(svg, encoding="utf-8")
    return {
        "stem": "Perhatikan pola gambar berikut. Gambar yang tepat untuk mengisi tanda tanya adalah ...",
        "correct": correct,
        "distractors": distractors[:4],
        "explanation": f"Penanda pada gambar bergerak dengan pola {rule}. Setelah menerapkan pola yang sama "
                       f"pada gambar keempat, hasilnya adalah {correct}.",
        "fast_track": {
            "time_target_seconds": 60,
            "steps": ["Pilih satu penanda tetap (titik atau posisi bentuk).",
                      "Bandingkan posisi penanda antara gambar pertama dan kedua.",
                      "Terapkan perubahan yang sama sampai gambar kelima."],
            "rule_or_formula": f"Transformasi: {rule}.",
            "elimination": "Buang opsi yang posisinya tidak sesuai hitungan langkah.",
            "traps": ["Mengikuti bentuk keseluruhan tanpa penanda.", "Menghitung rotasi berlawanan arah."],
            "check_10_detik": "Hitung ulang langkah dari gambar pertama sampai kelima.",
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 5", "BANK-SOAL-1000-HOTS-SPEC.md bab 4.3"],
        "image_path": f"assets/figural/{external_id}.svg",
        "image_alt_text": alt,
    }


def gen_bacaan(index):
    """index 0..79 memetakan ke 80 pertanyaan wacana unik."""
    flat = []
    for passage in BACAAN:
        for q in passage["questions"]:
            flat.append((passage, q))
    passage, q = flat[index]
    stem = f"Bacalah wacana berikut.\n\n{passage['passage']}\n\n{q['q']}"
    return {
        "stem": stem,
        "correct": q["options"][q["correct"]],
        "distractors": [o for i, o in enumerate(q["options"]) if i != q["correct"]],
        "explanation": q["explanation"],
        "fast_track": {
            "time_target_seconds": 80,
            "steps": ["Baca pertanyaan lebih dahulu, lalu wacana satu kali.",
                      "Tandai kalimat yang mendukung jawaban."] + q.get("steps", []),
            "rule_or_formula": "Jawaban harus didukung teks, bukan pengetahuan umum di luar teks.",
            "elimination": "Buang opsi yang terlalu luas atau tidak memiliki kalimat pendukung.",
            "traps": ["Menjawab dari asumsi pribadi.", "Menukar sebab dengan akibat."],
            "check_10_detik": "Tunjuk kalimat pendukung pada wacana sebelum mengunci jawaban.",
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 3.4", "BANK-SOAL-1000-HOTS-SPEC.md bab 4.3"],
        "level": q["level"], "difficulty": q["difficulty"],
    }


def gen_twk(subtopic, n):
    cases = TWK_CASES[subtopic]
    case = cases[n % len(cases)]
    ctx = CONTEXTS[(n // len(cases)) % len(CONTEXTS)]
    template = case["stem"]
    if "{satuan}" not in template:
        template = "Di {satuan} pada layanan {layanan}, " + template
    stem = instantiate(template, ctx).strip()
    stem = stem[0].upper() + stem[1:]
    correct = case["options"][case["correct"]]
    distractors = [o for i, o in enumerate(case["options"]) if i != case["correct"]]
    return {
        "stem": stem, "correct": correct, "distractors": distractors,
        "explanation": case["explanation"],
        "fast_track": {
            "time_target_seconds": 75,
            "steps": ["Tandai inti kasus: siapa berwenang, apa dasarnya, apa dampaknya.",
                      "Terapkan checklist LIMA pada setiap opsi.",
                      "Pilih opsi yang memenuhi legalitas, proporsionalitas, dan akuntabilitas."],
            **FT_TEMPLATE["TWK"],
        },
        "source_refs": [case["source"], "FAST-TRACK-HOTS-CPNS.md bab 6"],
    }


def gen_tkp(subtopic, n):
    pool = TKP_POOL[subtopic]
    item = pool[n % len(pool)]
    ctx = CONTEXTS[(n // len(pool)) % len(CONTEXTS)]
    template = item["stem"]
    if "{satuan}" not in template:
        template = "Anda bertugas di {satuan} dan menangani {layanan}. " + template
    stem = instantiate(template, ctx).strip()
    stem = stem[0].upper() + stem[1:]
    return {
        "stem": stem,
        "options": item["options"],
        "scores": item["scores"],
        "rationales": item["rationales"],
        "explanation": item["explanation"],
        "fast_track": {
            "time_target_seconds": 75,
            "steps": ["Terapkan rubrik LIMA pada setiap opsi.",
                      "Tandai opsi yang melanggar integritas atau prosedur.",
                      "Pilih opsi dengan skor 5: jujur, prosedural, dan menuntaskan."],
            **FT_TEMPLATE["TKP"],
        },
        "source_refs": ["FAST-TRACK-HOTS-CPNS.md bab 7", "BANK-SOAL-1000-HOTS-SPEC.md bab 4.4"],
    }


# ---------------------------------------------------------------- perakitan


def make_slots(quota, per_package):
    total = []
    for code, count in quota:
        total.extend([code] * count)
    random.shuffle(total)
    return [total[i * per_package:(i + 1) * per_package] for i in range(len(PACKAGES))]


def main():
    random.seed(20261127)
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.json"):
        old.unlink()

    twk_slots = make_slots(TWK_QUOTA, 20)
    tiu_slots = make_slots(TIU_QUOTA, 20)
    tkp_slots = make_slots(TKP_QUOTA, 10)

    counters = {code: 0 for code, _ in TWK_QUOTA + TIU_QUOTA + TKP_QUOTA}
    bacaan_index = 0
    rows = []
    level_counter = {"L2": 0, "L3": 0, "L4": 0}
    diff_counter = {"EASY": 0, "MEDIUM": 0, "HARD": 0}

    for pkg_i, pkg in enumerate(PACKAGES):
        keys = letter_plan()
        tkp_keys = tkp_letter_plan()
        key_i = 0
        tkp_i = 0
        levels = ["L2"] * 30 + ["L3"] * 15 + ["L4"] * 5
        diffs = ["EASY"] * 8 + ["MEDIUM"] * 25 + ["HARD"] * 17
        random.shuffle(levels)
        random.shuffle(diffs)

        positions = []
        for pos, code in enumerate(twk_slots[pkg_i], start=1):
            positions.append((pos, code))
        for pos, code in enumerate(tiu_slots[pkg_i], start=21):
            positions.append((pos, code))
        for pos, code in enumerate(tkp_slots[pkg_i], start=41):
            positions.append((pos, code))

        for idx, (pos, code) in enumerate(positions):
            level = levels[idx]
            diff = diffs[idx]
            n = counters[code]
            counters[code] += 1
            external_id = f"CPNS-HOTS-{code}-T{pkg_i + 1:02d}-{pos:02d}-{n + 1:03d}"

            if code.startswith("TWK"):
                item = gen_twk(code, n)
            elif code == "TIU-BACAAN":
                item = gen_bacaan(bacaan_index)
                bacaan_index += 1
            elif code == "TIU-FIGURAL":
                item = gen_figural(n, level, diff, external_id)
            elif code == "TIU-ANALOGI":
                item = gen_analogi(n, level, diff)
            elif code == "TIU-SILOGISME":
                item = gen_silogisme(n, level, diff)
            elif code == "TIU-MAKNA":
                item = gen_makna(n, level, diff)
            elif code == "TIU-DERET":
                item = gen_deret(n, level, diff)
            elif code == "TIU-ARITMATIKA":
                item = gen_aritmatika(n, level, diff)
            elif code == "TIU-PROPORSI":
                item = gen_proporsi(n, level, diff)
            elif code == "TIU-DATA":
                item = gen_data(n, level, diff)
            else:
                item = gen_tkp(code, n)

            record = {
                "external_id": external_id,
                "category": code.split("-")[0],
                "subtopic_code": code,
                "package_code": pkg,
                "package_position": pos,
                "cognitive_level": level,
                "difficulty": diff,
                "stem": item["stem"],
                "explanation": item["explanation"],
                "fast_track": item["fast_track"],
                "source_refs": item["source_refs"],
                "version": 1,
                "author": "Penulis",
                "reviewer": "Reviewer",
                "review_status": "DRAFT",
            }
            if code.startswith("TKP"):
                target = tkp_keys[tkp_i]
                tkp_i += 1
                opts, scores, rat, _ = place_tkp(item["options"], item["scores"],
                                                 item["rationales"], item["explanation"], target)
                record["question_type"] = "TKP"
                record["options"] = opts
                record["answer_key"] = scores
                record["option_rationales"] = rat
            else:
                target = keys[key_i]
                key_i += 1
                opts, correct = place_options(item["correct"], item["distractors"], target)
                record["question_type"] = "SINGLE_CHOICE"
                record["options"] = opts
                record["answer_key"] = {"correct_option": correct}
            if code == "TIU-FIGURAL":
                record["image_url"] = item["image_path"]
                record["image_alt_text"] = item["image_alt_text"]

            (OUT / f"{external_id}.json").write_text(
                json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")

            level_counter[level] += 1
            diff_counter[diff] += 1
            rows.append([external_id, record["category"], code, pkg, pos, record["question_type"],
                         level, diff, "DRAFT", "DRAFT", "true" if code == "TIU-FIGURAL" else "false"])

    with MANIFEST.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["external_id", "category", "subtopic_code", "package_code", "package_position",
                         "question_type", "cognitive_level", "difficulty", "status", "review_status",
                         "has_image"])
        writer.writerows(rows)

    print(f"OK {len(rows)} record ditulis ke {OUT}")
    print(f"Manifest: {MANIFEST}")
    print("Kognitif:", level_counter)
    print("Kesulitan:", diff_counter)
    for code, _ in TWK_QUOTA + TIU_QUOTA + TKP_QUOTA:
        print(f"  {code}: {counters[code]}")


if __name__ == "__main__":
    main()
