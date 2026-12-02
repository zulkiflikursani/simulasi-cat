'use client'

import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react'
import { authHeaders, sessionHeaders } from '@/lib/auth-client'
import { evaluatePassingGrade } from '@/lib/passing-grade'
import { questionImageAlt, questionImageSrc } from '@/lib/question-image'
import { OptionMedia } from '@/components/OptionMedia'

interface Option {
  id: string
  label: string
  text: string
  is_correct?: boolean
  score?: number | null
}

interface FastTrack {
  time_target_seconds?: number
  steps?: string[]
  rule_or_formula?: string
  elimination?: string
  traps?: string[]
  check_10_detik?: string
}

interface AttemptQuestion {
  id: string
  position: number
  answer: { option_label: string } | null
  question_version: {
    stem: string
    image_url?: string | null
    image_alt_text?: string | null
    explanation?: string | null
    fast_track?: FastTrack | null
    option_rationales?: Record<string, string> | null
    question: { category: string; subtopic_code: string | null; question_type: string } | null
    options: Option[]
  }
}

interface CategoryBreakdown {
  score: number
  correct: number
  incorrect: number
  unanswered: number
}

interface SubtopicBreakdown {
  score: number
  correct: number
  incorrect: number
  unanswered: number
  category: string
  question_type: string
}

interface AttemptResult {
  total_score: number
  correct_count: number
  incorrect_count: number
  unanswered_count: number
  breakdown_json?: {
    by_category?: Record<string, CategoryBreakdown>
    by_subtopic?: Record<string, SubtopicBreakdown>
  } | null
}

interface Attempt {
  id: string
  status: string
  source: string
  question_count: number
  results: AttemptResult | null
  package: {
    code: string
    title: string
    scoring_config: Record<string, unknown> | null
    question_count: number
  } | null
  attempt_questions: AttemptQuestion[]
}

type AnswerState = 'correct' | 'incorrect' | 'blank' | 'scored'

const STATE_LABEL: Record<AnswerState, string> = {
  correct: 'Benar',
  incorrect: 'Salah',
  blank: 'Kosong',
  scored: 'Dinilai',
}

const STATE_CHIP: Record<AnswerState, string> = {
  correct: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  incorrect: 'bg-red-50 text-red-700 border-red-200',
  blank: 'bg-stone-100 text-stone-500 border-stone-200',
  scored: 'bg-accent-50 text-accent-700 border-accent-200',
}

/**
 * Kelemahan per subtopik. Memakai agregasi server (`breakdown_json.by_subtopic`);
 * hasil lama yang belum punya agregasi dihitung ulang dari soal yang ditampilkan.
 */
function subtopicStats(
  breakdown: AttemptResult['breakdown_json'] | undefined,
  questions: AttemptQuestion[]
): Array<SubtopicBreakdown & { code: string }> {
  const stored = breakdown?.by_subtopic
  if (stored && Object.keys(stored).length > 0) {
    return Object.entries(stored).map(([code, stat]) => ({ code, ...stat }))
  }

  const map = new Map<string, SubtopicBreakdown & { code: string }>()
  for (const aq of questions) {
    const info = aq.question_version?.question
    const code = info?.subtopic_code
    if (!code) continue
    const stat =
      map.get(code) ??
      ({
        code,
        category: info?.category ?? 'UNKNOWN',
        question_type: info?.question_type ?? 'SINGLE_CHOICE',
        score: 0,
        correct: 0,
        incorrect: 0,
        unanswered: 0,
      } as SubtopicBreakdown & { code: string })

    const options = aq.question_version?.options ?? []
    const chosen = options.find((option) => option.label === aq.answer?.option_label)
    if (!aq.answer) {
      stat.unanswered++
    } else if (stat.question_type === 'TKP') {
      stat.score += typeof chosen?.score === 'number' ? chosen.score : 0
    } else if (chosen?.is_correct) {
      stat.correct++
    } else {
      stat.incorrect++
    }
    map.set(code, stat)
  }
  return [...map.values()]
}

export default function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: attemptId } = use(params)
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [loading, setLoading] = useState(true)
  const [drilling, setDrilling] = useState<string | null>(null)
  const [drillError, setDrillError] = useState('')

  const startDrill = async (subtopicCode: string) => {
    if (!attemptId) return
    setDrilling(subtopicCode)
    setDrillError('')
    try {
      const res = await fetch('/api/attempts/drill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...sessionHeaders() },
        body: JSON.stringify({ attempt_id: attemptId, subtopic_code: subtopicCode }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.attempt?.id) {
        setDrillError(data?.error || 'Gagal memulai latihan. Coba lagi.')
        return
      }
      window.location.href = `/ujian/${data.attempt.id}`
    } catch {
      setDrillError('Gagal terhubung ke server. Coba lagi.')
    } finally {
      setDrilling(null)
    }
  }

  useEffect(() => {
    if (!attemptId) {
      setLoading(false)
      return
    }
    fetch(`/api/attempts/${attemptId}`, { headers: authHeaders() })
      .then((r) => r.json())
      .then((data: { attempt?: Attempt }) => {
        setAttempt(data.attempt ?? null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [attemptId])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="glass-panel p-8 text-center">
          <div className="text-stone-500 animate-pulse-soft">Memuat hasil...</div>
        </div>
      </div>
    )
  }

  if (!attempt) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
        <div className="card max-w-sm text-center">
          <h2 className="mb-2 text-xl font-extrabold tracking-tight text-stone-900">Hasil tidak ditemukan</h2>
          <p className="text-sm text-stone-500">Hasil ini tidak tersedia untuk akun Anda.</p>
          <Link href="/dashboard" className="btn btn-primary mt-5 w-full">
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const result = attempt.results
  const score = result?.total_score ?? 0
  const correct = result?.correct_count ?? 0
  const incorrect = result?.incorrect_count ?? 0
  const unanswered = result?.unanswered_count ?? 0
  const total = attempt.question_count
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0
  // FREE-09/FREE-11: Free hanya kunci jawaban; Berbayar mendapat penjelasan semua jawaban
  const isPaid = attempt.source === 'PAID'
  // Ambang batas SKD per kategori diatur per paket (Package.scoring_config.passing_grade).
  // Ambang batas hanya bermakna pada ujian penuh; latihan 10 soal (dan attempt
  // Free) tidak dinilai dengan ambang paket 50 soal.
  const isFullRun = attempt.question_count === (attempt.package?.question_count ?? attempt.question_count)
  const passing = isFullRun
    ? evaluatePassingGrade(result?.breakdown_json, attempt.package?.scoring_config)
    : null
  const evaluated = passing?.categories.filter((c) => c.evaluated) ?? []

  // Urutkan dari ketepatan terendah; TKP dinilai dari poin (maks 5 per soal).
  const weaknesses = subtopicStats(result?.breakdown_json, attempt.attempt_questions)
    .map((stat) => {
      const total = stat.correct + stat.incorrect + stat.unanswered
      const ratio =
        total === 0
          ? 1
          : stat.question_type === 'TKP'
            ? Math.min(1, stat.score / (total * 5))
            : stat.correct / total
      return { ...stat, total, ratio }
    })
    .filter((stat) => stat.total > 0 && stat.ratio < 1)
    .sort((a, b) => a.ratio - b.ratio)
    .slice(0, 3)

  const grade = (() => {
    if (accuracy >= 80) return { label: 'Sangat baik', chip: 'bg-emerald-50 text-emerald-700' }
    if (accuracy >= 60) return { label: 'Baik', chip: 'bg-accent-50 text-accent-700' }
    if (accuracy >= 40) return { label: 'Cukup', chip: 'bg-amber-50 text-amber-700' }
    return { label: 'Perlu perbaikan', chip: 'bg-stone-100 text-stone-600' }
  })()

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-700 hover:text-accent-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">Hasil Ujian</h1>
            <p className="mt-1 text-sm text-stone-500">
              {attempt.package?.title ?? attempt.package?.code ?? 'Paket simulasi'} ·{' '}
              {isPaid ? 'Berbayar' : 'Free'} · {total} soal
            </p>
          </div>
          <Link href="/ujian/mulai" className="btn btn-primary px-4 py-2 text-sm">
            Coba paket lain
          </Link>
        </header>

        <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start">
          <aside className="space-y-4 lg:sticky lg:top-6">
            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-stat">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">Skor akhir</p>
                  <p className="mt-1 text-5xl font-extrabold leading-none tracking-tight text-stone-900">{score}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${grade.chip}`}>{grade.label}</span>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-brand-500 transition-all duration-700"
                  style={{ width: `${accuracy}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-stone-500">
                Akurasi {accuracy}% · {correct} dari {total} soal benar
              </p>

              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-stone-100 pt-4 text-center">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Benar</dt>
                  <dd className="mt-0.5 text-lg font-bold text-emerald-700">{correct}</dd>
                </div>
                <div className="border-x border-stone-100">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-red-500">Salah</dt>
                  <dd className="mt-0.5 text-lg font-bold text-red-600">{incorrect}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Kosong</dt>
                  <dd className="mt-0.5 text-lg font-bold text-stone-700">{unanswered}</dd>
                </div>
              </dl>
            </section>

            {passing && (
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-stat">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">
                    Ambang batas SKD
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      passing.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {passing.passed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {passing.passed ? 'Lulus' : 'Belum lulus'}
                  </span>
                </div>

                <ul className="mt-3 space-y-2">
                  {evaluated.map((c) => {
                    const ratio = c.threshold > 0 ? Math.min(100, Math.round((c.score / c.threshold) * 100)) : 0
                    return (
                      <li key={c.category} className="rounded-xl bg-stone-50 px-3 py-2">
                        <div className="flex items-baseline justify-between text-xs font-semibold">
                          <span className="text-stone-700">{c.category}</span>
                          <span className={c.passed ? 'text-emerald-700' : 'text-red-600'}>
                            {c.score}
                            <span className="font-normal text-stone-400"> / {c.threshold}</span>
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-200">
                          <div
                            className={`h-full rounded-full ${c.passed ? 'bg-emerald-500' : 'bg-red-400'}`}
                            style={{ width: `${ratio}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-stone-500">
                          {c.passed ? `Aman ${c.score - c.threshold} poin` : `Kurang ${c.gap} poin`}
                        </p>
                      </li>
                    )
                  })}
                </ul>

                <p className="mt-3 text-[11px] leading-relaxed text-stone-500">
                  {passing.passed
                    ? 'Semua kategori memenuhi ambang batas paket ini.'
                    : `Belum memenuhi: ${passing.failed.join(', ')}.`}{' '}
                  {passing.partial ? 'Kategori tanpa soal pada ujian ini tidak dinilai. ' : ''}
                  Skor memakai aturan paket ini, bukan komposisi resmi SKD 30/35/45 soal.
                </p>
              </section>
            )}

            {weaknesses.length > 0 && (
              <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-stat">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">
                  Kelemahan utama
                </h2>
                <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                  Subtopik dengan ketepatan terendah pada ujian ini. Setiap latihan memakai 1
                  kuota attempt paket Anda.
                </p>

                <ul className="mt-3 space-y-3">
                  {weaknesses.map((stat) => (
                    <li key={stat.code} className="rounded-xl bg-stone-50 px-3 py-2.5">
                      <div className="flex items-baseline justify-between gap-2 text-xs font-semibold">
                        <span className="break-all text-stone-700">{stat.code}</span>
                        <span className="shrink-0 text-stone-500">{Math.round(stat.ratio * 100)}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-200">
                        <div
                          className="h-full rounded-full bg-brand-500"
                          style={{ width: `${Math.round(stat.ratio * 100)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-stone-500">
                        {stat.question_type === 'TKP'
                          ? `Poin ${stat.score} dari ${stat.total * 5}`
                          : `Benar ${stat.correct} dari ${stat.total} soal`}
                      </p>
                      <button
                        type="button"
                        onClick={() => void startDrill(stat.code)}
                        disabled={drilling !== null}
                        className="btn btn-outline mt-2 w-full px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {drilling === stat.code ? 'Menyiapkan latihan...' : 'Latih 10 soal'}
                      </button>
                    </li>
                  ))}
                </ul>

                {drillError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
                  >
                    {drillError}{' '}
                    <Link href="/paket" className="font-semibold underline">
                      Lihat paket
                    </Link>
                  </p>
                )}
              </section>
            )}

            {!isPaid && (
              <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
                Mode Free menampilkan kunci jawaban saja. Penjelasan dan cara cepat tersedia untuk peserta Berbayar.
              </section>
            )}
          </aside>

          <section className="min-w-0">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-lg font-extrabold tracking-tight text-stone-900">
                {isPaid ? 'Pembahasan Soal' : 'Kunci Jawaban'}
              </h2>
              <p className="text-xs text-stone-500">{attempt.attempt_questions.length} soal ditampilkan</p>
            </div>

            <div className="space-y-3">
              {attempt.attempt_questions?.map((aq) => {
                const answer = aq.answer
                const category = aq.question_version?.question?.category
                const subtopic = aq.question_version?.question?.subtopic_code
                const qtype = aq.question_version?.question?.question_type
                const isTKP = qtype === 'TKP'
                const chosenLabel = answer?.option_label ?? ''
                const answered = chosenLabel !== ''
                // Opsi sudah berurutan A–E dari server.
                const options = aq.question_version?.options ?? []
                const correctOpt = options.find((option) => option.is_correct)
                const chosenOpt = options.find((option) => option.label === chosenLabel)
                const fastTrack = aq.question_version?.fast_track ?? null
                const rationales = aq.question_version?.option_rationales ?? null

                let state: AnswerState = 'blank'
                if (!answered) state = 'blank'
                else if (isTKP) state = 'scored'
                else state = chosenLabel === correctOpt?.label ? 'correct' : 'incorrect'

                return (
                  <article
                    key={aq.id}
                    className="rounded-2xl border border-stone-200 bg-white p-4 shadow-stat sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-stone-900">Soal {aq.position}</span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATE_CHIP[state]}`}
                        >
                          {STATE_LABEL[state]}
                          {isTKP && answered ? ` · ${chosenOpt?.score ?? '-'}/5` : ''}
                        </span>
                      </div>
                      <span className="text-[11px] text-stone-400">
                        {category}
                        {subtopic ? ` · ${subtopic}` : ''}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-stone-700">{aq.question_version?.stem}</p>

                    {questionImageSrc(aq.question_version?.image_url) && (
                      <figure className="mt-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={questionImageSrc(aq.question_version?.image_url) ?? ''}
                          alt={questionImageAlt(
                            aq.question_version?.image_alt_text,
                            `Gambar pola soal ${aq.position}`
                          )}
                          className="mx-auto h-auto w-full max-w-[380px] rounded-lg border border-stone-200 bg-white"
                        />
                      </figure>
                    )}

                    <ul className="mt-3 space-y-1.5">
                      {options.map((option) => {
                        const isChosen = option.label === chosenLabel
                        const isKey = option.is_correct
                        // TKP tidak punya kunci tunggal: pilihan peserta tidak boleh diwarnai merah.
                        const tone = isKey
                          ? 'border-emerald-200 bg-emerald-50/70'
                          : isChosen
                            ? isTKP
                              ? 'border-accent-300 bg-accent-50/70'
                              : 'border-red-200 bg-red-50/70'
                            : 'border-stone-200 bg-white'
                        return (
                          <li
                            key={option.id}
                            className={`flex gap-2 rounded-xl border px-3 py-2 text-sm text-stone-700 ${tone}`}
                          >
                            <span
                              className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[11px] font-bold ${
                                isKey
                                  ? 'border-emerald-500 bg-emerald-500 text-white'
                                  : isChosen
                                    ? isTKP
                                      ? 'border-accent-500 bg-accent-500 text-white'
                                      : 'border-red-400 bg-red-400 text-white'
                                    : 'border-stone-300 text-stone-500'
                              }`}
                            >
                              {option.label}
                            </span>
                            <span className="min-w-0 break-words">
                              <OptionMedia
                                questionImage={aq.question_version?.image_url}
                                label={option.label}
                                text={option.text}
                              />
                              {isPaid && rationales?.[option.label] ? (
                                <span className="mt-1 block text-xs text-stone-500">{rationales[option.label]}</span>
                              ) : null}
                            </span>
                            <span className="ml-auto flex shrink-0 items-start gap-1 text-[10px] font-semibold">
                              {isChosen && (
                                <span className="whitespace-nowrap rounded-full bg-stone-800 px-2 py-0.5 text-white">
                                  Jawaban Anda
                                </span>
                              )}
                              {isKey && !isTKP && (
                                <span className="whitespace-nowrap rounded-full bg-emerald-600 px-2 py-0.5 text-white">
                                  Kunci
                                </span>
                              )}
                              {isTKP && typeof option.score === 'number' && option.score > 0 && (
                                <span className="whitespace-nowrap rounded-full bg-stone-100 px-2 py-0.5 text-stone-500">
                                  {option.score}
                                </span>
                              )}
                            </span>
                          </li>
                        )
                      })}
                    </ul>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-stone-100 pt-3 text-xs text-stone-500">
                      <p>
                        Jawaban Anda:{' '}
                        <span className={answered ? 'font-semibold text-stone-800' : 'font-semibold text-stone-400'}>
                          {answered ? `${chosenLabel}. ${chosenOpt?.text ?? ''}` : 'Tidak dijawab'}
                        </span>
                      </p>
                      {isTKP ? (
                        <p>
                          Bobot:{' '}
                          <span className="font-semibold text-accent-700">{chosenOpt?.score ?? '—'}</span>{' '}
                          <span className="text-stone-400">(tanpa kunci tunggal)</span>
                        </p>
                      ) : (
                        <p>
                          Kunci:{' '}
                          <span className="font-semibold text-stone-800">
                            {correctOpt ? `${correctOpt.label}. ${correctOpt.text}` : '—'}
                          </span>
                        </p>
                      )}
                    </div>

                    {isPaid && aq.question_version?.explanation ? (
                      <div className="mt-3 rounded-xl bg-stone-50 p-3 text-sm leading-relaxed text-stone-600">
                        <span className="font-semibold text-stone-700">Penjelasan: </span>
                        {aq.question_version.explanation}
                      </div>
                    ) : null}

                    {isPaid && fastTrack ? (
                      <div className="mt-2 rounded-xl border border-accent-200 bg-accent-50/60 p-3 text-sm text-stone-700">
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-accent-700">Cara cepat</span>
                          {typeof fastTrack.time_target_seconds === 'number' ? (
                            <span className="text-[11px] font-medium text-accent-700">
                              Target {fastTrack.time_target_seconds} detik
                            </span>
                          ) : null}
                        </div>
                        {fastTrack.steps?.length ? (
                          <ol className="list-inside list-decimal space-y-0.5 text-[13px]">
                            {fastTrack.steps.map((step, index) => (
                              <li key={index}>{step}</li>
                            ))}
                          </ol>
                        ) : null}
                        {fastTrack.rule_or_formula ? (
                          <p className="mt-1 text-[13px]">
                            <span className="text-stone-500">Rumus/aturan: </span>
                            {fastTrack.rule_or_formula}
                          </p>
                        ) : null}
                        {fastTrack.elimination ? (
                          <p className="mt-1 text-[13px]">
                            <span className="text-stone-500">Eliminasi: </span>
                            {fastTrack.elimination}
                          </p>
                        ) : null}
                        {fastTrack.traps?.length ? (
                          <p className="mt-1 text-[13px]">
                            <span className="text-stone-500">Jebakan: </span>
                            {fastTrack.traps.join('; ')}
                          </p>
                        ) : null}
                        {fastTrack.check_10_detik ? (
                          <p className="mt-1 text-[13px]">
                            <span className="text-stone-500">Cek 10 detik: </span>
                            {fastTrack.check_10_detik}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </article>
                )
              })}
            </div>

            <div className="mt-6 text-center">
              <Link href="/dashboard" className="btn btn-primary px-8 py-3 font-semibold">
                Kembali ke Dashboard
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
