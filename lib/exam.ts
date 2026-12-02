import { prisma } from './prisma'

/** Status attempt yang berarti ujian sudah selesai (PRD 7.3 dan 10.2). */
export const FINISHED_STATUSES = ['SUBMITTED', 'AUTO_SUBMITTED', 'EXPIRED'] as const
export type FinishedStatus = (typeof FINISHED_STATUSES)[number]

export function isFinishedStatus(status: string): status is FinishedStatus {
  return (FINISHED_STATUSES as readonly string[]).includes(status)
}

type AttemptWithDetail = NonNullable<Awaited<ReturnType<typeof loadAttempt>>>

function loadAttempt(attemptId: string) {
  return prisma.attempt.findUnique({
    where: { id: attemptId },
    include: {
      attempt_questions: {
        include: {
          answer: true,
          question_version: {
            include: {
              options: true,
              question: { select: { category: true, subtopic_code: true, question_type: true } },
            },
          },
        },
      },
      package: { select: { scoring_config: true, code: true, title: true } },
      results: true,
    },
  })
}

export type FinalizeResult = { status: FinishedStatus; score: number; resultId: string; alreadyFinal: boolean }

/**
 * Hitung skor dan tutup attempt (submit manual atau auto-submit saat waktu habis).
 * Aman dipanggil berulang: hasil yang sudah ada tidak diubah (immutable).
 */
export async function finalizeAttempt(
  attemptId: string,
  opts: { auto?: boolean } = {}
): Promise<FinalizeResult | null> {
  const attempt = await loadAttempt(attemptId)
  if (!attempt) return null

  if (attempt.results && isFinishedStatus(attempt.status)) {
    return {
      status: attempt.status,
      score: attempt.results.total_score,
      resultId: attempt.results.id,
      alreadyFinal: true,
    }
  }

  const cfg = (attempt.package?.scoring_config ?? {}) as Record<string, unknown>
  const single = (cfg.single_choice ?? {}) as Record<string, unknown>
  const scCorrect = typeof single.correct === 'number' ? single.correct : 5
  const scWrong = typeof single.wrong === 'number' ? single.wrong : 0

  let totalScore = 0
  let correctCount = 0
  let incorrectCount = 0
  let unansweredCount = 0
  const byCategory: Record<string, { score: number; correct: number; incorrect: number; unanswered: number }> = {}
  // Agregasi per subtopik dipakai halaman hasil untuk menunjuk kelemahan dan
  // menawarkan latihan soal pada subtopik tersebut.
  const bySubtopic: Record<
    string,
    {
      score: number
      correct: number
      incorrect: number
      unanswered: number
      category: string
      question_type: string
    }
  > = {}

  const items = attempt.attempt_questions.map((aq) => {
    const category = aq.question_version.question?.category ?? 'UNKNOWN'
    const qtype = aq.question_version.question?.question_type ?? 'SINGLE_CHOICE'
    const subtopic = aq.question_version.question?.subtopic_code ?? null
    const isTkp = qtype === 'TKP'
    const correctOption = aq.question_version.options.find((o) => o.is_correct)
    const chosen = aq.answer
      ? aq.question_version.options.find((o) => o.label === aq.answer?.option_label)
      : undefined

    const bucket = (byCategory[category] ??= { score: 0, correct: 0, incorrect: 0, unanswered: 0 })
    const subBucket = subtopic
      ? (bySubtopic[subtopic] ??= {
          score: 0,
          correct: 0,
          incorrect: 0,
          unanswered: 0,
          category,
          question_type: qtype,
        })
      : null

    let isCorrect: boolean | null = null
    let earned = 0
    if (!aq.answer) {
      unansweredCount++
      bucket.unanswered++
      if (subBucket) subBucket.unanswered++
    } else if (isTkp) {
      earned = chosen?.score ?? 0
      bucket.score += earned
      if (subBucket) subBucket.score += earned
    } else {
      isCorrect = aq.answer.option_label === correctOption?.label
      earned = isCorrect ? scCorrect : scWrong
      if (isCorrect) {
        correctCount++
        bucket.correct++
        if (subBucket) subBucket.correct++
      } else {
        incorrectCount++
        bucket.incorrect++
        if (subBucket) subBucket.incorrect++
      }
      bucket.score += earned
      if (subBucket) subBucket.score += earned
    }
    totalScore += earned

    return {
      question_id: aq.question_version_id,
      position: aq.position,
      category,
      subtopic,
      question_type: qtype,
      user_answer: aq.answer?.option_label ?? null,
      correct_answer: correctOption?.label ?? null,
      is_correct: isCorrect,
      score_earned: earned,
    }
  })

  const status: FinishedStatus = opts.auto ? 'AUTO_SUBMITTED' : 'SUBMITTED'
  const breakdown = { items, by_category: byCategory, by_subtopic: bySubtopic }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const result = await tx.attemptResult.create({
        data: {
          attempt_id: attempt.id,
          total_score: totalScore,
          breakdown_json: breakdown,
          correct_count: correctCount,
          incorrect_count: incorrectCount,
          unanswered_count: unansweredCount,
        },
      })
      await tx.attempt.update({
        where: { id: attempt.id },
        data: { status, submitted_at: new Date(), score: totalScore },
      })
      return result
    })
    return { status, score: totalScore, resultId: created.id, alreadyFinal: false }
  } catch (error) {
    // Dua request submit hampir bersamaan: hasil pertama yang berlaku.
    const existing = await prisma.attemptResult.findUnique({ where: { attempt_id: attempt.id } })
    if (existing) {
      return {
        status: isFinishedStatus(attempt.status) ? attempt.status : status,
        score: existing.total_score,
        resultId: existing.id,
        alreadyFinal: true,
      }
    }
    throw error
  }
}

/** Auto-submit bila waktu habis (PRD 10.2), dipanggil sebelum membaca/menyimpan attempt. */
export async function expireIfNeeded(attemptId: string): Promise<'none' | 'expired'> {
  const attempt = await prisma.attempt.findUnique({
    where: { id: attemptId },
    select: { id: true, status: true, ends_at: true },
  })
  if (!attempt || attempt.status !== 'STARTED' || !attempt.ends_at) return 'none'
  if (Date.now() < attempt.ends_at.getTime()) return 'none'
  await finalizeAttempt(attempt.id, { auto: true })
  return 'expired'
}

export type SanitizeOptions = { isPaid: boolean }

type SanitizableOption = {
  id: string
  label: string
  text: string
  is_correct: boolean
  score: number | null
  order_index: number
}

type SanitizableAttempt = {
  status: string
  attempt_questions: Array<{
    question_version: {
      explanation: string | null
      fast_track?: unknown
      option_rationales?: unknown
      options: SanitizableOption[]
    }
  }>
}

function toNumberOrNull(value: unknown): number | null {
  return typeof value === 'number' ? value : null
}

/**
 * Sembunyikan data yang tidak boleh diterima peserta.
 * - Saat ujian berjalan: tidak ada is_correct/score/explanation untuk siapa pun.
 * - Setelah selesai: Free hanya kunci jawaban; penjelasan & skor TKP hanya untuk Berbayar.
 */
export function sanitizeAttempt<T extends SanitizableAttempt | null>(
  attempt: T,
  opts: SanitizeOptions
): T {
  if (!attempt) return attempt
  const finished = isFinishedStatus(attempt.status)

  const showExplanation = finished && opts.isPaid
  const attempt_questions = attempt.attempt_questions.map((aq) => {
    // Kunci dihilangkan sepenuhnya (bukan dikirim null) agar tidak bocor saat ujian berjalan.
    const {
      explanation: explanationRaw,
      fast_track: fastTrackRaw,
      option_rationales: rationalesRaw,
      ...versionRest
    } = aq.question_version
    return {
      ...aq,
      question_version: {
        ...versionRest,
        ...(showExplanation && explanationRaw ? { explanation: explanationRaw } : {}),
        ...(showExplanation && fastTrackRaw ? { fast_track: fastTrackRaw } : {}),
        ...(showExplanation && rationalesRaw ? { option_rationales: rationalesRaw } : {}),
        options: aq.question_version.options.map((option) => ({
          id: option.id,
          label: option.label,
          text: option.text,
          order_index: option.order_index,
          ...(finished
            ? {
                is_correct: option.is_correct,
                // Bobot TKP bagian dari kunci yang boleh dilihat setelah selesai.
                score: toNumberOrNull(option.score),
              }
            : {}),
        })),
      },
    }
  })

  return { ...attempt, attempt_questions } as T
}
