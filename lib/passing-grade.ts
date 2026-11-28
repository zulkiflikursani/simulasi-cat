/**
 * Ambang batas SKD per kategori (TWK, TIU, TKP).
 *
 * Ambang batas disimpan per paket di `Package.scoring_config.passing_grade` karena
 * skala tiap paket berbeda (paket mini 20/20/10 soal tidak mungkin memakai angka
 * nasional 65/80/166 yang dihitung dari 30/35/45 soal).
 */

export const SKD_CATEGORIES = ['TWK', 'TIU', 'TKP'] as const
export type SkdCategory = (typeof SKD_CATEGORIES)[number]

export type PassingGrade = Record<SkdCategory, number>

export type CategoryVerdict = {
  category: SkdCategory
  score: number
  threshold: number
  passed: boolean
  /** Kekurangan poin saat belum lulus; 0 saat lulus. */
  gap: number
  /** false bila paket/attempt tidak memuat soal kategori ini (mis. attempt Free 10 soal). */
  evaluated: boolean
}

export type PassingGradeVerdict = {
  passed: boolean
  categories: CategoryVerdict[]
  failed: SkdCategory[]
  /** true bila tidak semua kategori SKD ada di attempt ini. */
  partial: boolean
}

/** Ambang batas SKD nasional dan skor maksimum resminya (30/35/45 soal × 5). */
export const NATIONAL_SKD_PASSING_GRADE: PassingGrade = { TWK: 65, TIU: 80, TKP: 166 }
export const NATIONAL_SKD_MAX_SCORE: PassingGrade = { TWK: 150, TIU: 175, TKP: 225 }

/** Ambang batas paket dari scoring_config; null bila belum diatur / tidak valid. */
export function readPassingGrade(scoringConfig: unknown): PassingGrade | null {
  if (!scoringConfig || typeof scoringConfig !== 'object') return null
  const raw = (scoringConfig as Record<string, unknown>).passing_grade
  if (!raw || typeof raw !== 'object') return null

  const grade = {} as PassingGrade
  for (const category of SKD_CATEGORIES) {
    const value = (raw as Record<string, unknown>)[category]
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null
    grade[category] = value
  }
  return grade
}

/**
 * Nilai kelulusan dari breakdown hasil ujian (`by_category` yang dihitung
 * finalizeAttempt) dibandingkan ambang batas paket. Null bila data belum ada.
 */
export function evaluatePassingGrade(
  breakdown: unknown,
  scoringConfig: unknown
): PassingGradeVerdict | null {
  const grade = readPassingGrade(scoringConfig)
  if (!grade) return null

  const byCategory =
    breakdown && typeof breakdown === 'object'
      ? (breakdown as Record<string, unknown>).by_category
      : undefined
  if (!byCategory || typeof byCategory !== 'object') return null

  const buckets = byCategory as Record<string, unknown>

  const categories = SKD_CATEGORIES.map((category): CategoryVerdict => {
    const bucket = buckets[category]
    const rawScore =
      bucket && typeof bucket === 'object' ? (bucket as Record<string, unknown>).score : undefined
    const evaluated = typeof rawScore === 'number' && Number.isFinite(rawScore)
    const score = evaluated ? (rawScore as number) : 0
    const threshold = grade[category]
    return {
      category,
      score,
      threshold,
      passed: evaluated && score >= threshold,
      gap: evaluated ? Math.max(0, threshold - score) : 0,
      evaluated,
    }
  })

  const assessed = categories.filter((c) => c.evaluated)
  // Tidak ada satu pun kategori yang dinilai: tampilkan tanpa status kelulusan.
  if (assessed.length === 0) return null

  const failed = assessed.filter((c) => !c.passed).map((c) => c.category)
  return {
    passed: failed.length === 0,
    categories,
    failed,
    partial: assessed.length < SKD_CATEGORIES.length,
  }
}

/** Ambang batas proporsional terhadap komposisi soal paket. */
export function scaledPassingGrade(maxScorePerCategory: Partial<Record<SkdCategory, number>>): PassingGrade | null {
  const grade = {} as PassingGrade
  for (const category of SKD_CATEGORIES) {
    const max = maxScorePerCategory[category]
    if (typeof max !== 'number' || max <= 0) return null
    const ratio = NATIONAL_SKD_PASSING_GRADE[category] / NATIONAL_SKD_MAX_SCORE[category]
    grade[category] = Math.ceil(ratio * max)
  }
  return grade
}
