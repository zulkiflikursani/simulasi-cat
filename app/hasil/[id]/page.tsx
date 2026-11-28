'use client'

import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { authHeaders } from '@/lib/auth-client'

interface Option {
  id: string
  label: string
  text: string
  is_correct?: boolean
  score?: number | null
}

interface AttemptQuestion {
  id: string
  position: number
  answer: { option_label: string } | null
  question_version: {
    stem: string
    explanation?: string | null
    question: { category: string; subtopic_code: string | null; question_type: string } | null
    options: Option[]
  }
}

interface AttemptResult {
  total_score: number
  correct_count: number
  incorrect_count: number
  unanswered_count: number
}

interface Attempt {
  id: string
  status: string
  source: string
  question_count: number
  results: AttemptResult | null
  attempt_questions: AttemptQuestion[]
}

export default function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: attemptId } = use(params)
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [loading, setLoading] = useState(true)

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
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <div className="glass-panel p-8 text-center">
          <div className="text-stone-500 animate-pulse-soft">Memuat hasil...</div>
        </div>
      </div>
    )
  }

  if (!attempt) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero px-4">
        <div className="glass-panel p-8 text-center max-w-sm">
          <h2 className="text-xl font-bold text-stone-800 mb-2">Hasil tidak ditemukan</h2>
          <Link href="/dashboard" className="btn btn-primary mt-4 w-full">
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
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0
  // FREE-09/FREE-11: Free hanya kunci jawaban; Berbayar mendapat penjelasan semua jawaban
  const isPaid = attempt.source === 'PAID'

  const grade = (() => {
    if (percentage >= 80) return { label: 'Sangat Baik', color: 'text-emerald-700' }
    if (percentage >= 60) return { label: 'Baik', color: 'text-amber-700' }
    if (percentage >= 40) return { label: 'Cukup', color: 'text-stone-700' }
    return { label: 'Perlu Perbaikan', color: 'text-stone-700' }
  })()

  return (
    <div className="min-h-screen bg-gradient-hero py-8 sm:py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-8">
          <Link href="/dashboard" className="btn btn-outline px-4 py-2 text-sm">
            ← Kembali ke Dashboard
          </Link>
          <h1 className="text-xl font-bold text-stone-800">Hasil Ujian</h1>
        </div>

        <div className="glass-panel p-6 sm:p-8 text-center mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-200/40 rounded-full blur-[80px] -z-10" />
          <div className="relative">
            <div className="text-5xl sm:text-6xl font-bold text-stone-800 mb-2">{score}</div>
            <div className="text-stone-500 text-sm mb-6">Skor Akhir</div>
            <div className={`text-xl sm:text-2xl font-bold ${grade.color} mb-2`}>
              {grade.label} ({percentage}%)
            </div>
            <p className="text-xs text-stone-500">
              {isPaid ? 'Paket berbayar' : 'Paket Free'} · {total} soal
            </p>
            <div className="w-full h-2 bg-stone-200 rounded-full mt-6 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-600 to-indigo-600 transition-all duration-1000"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8">
          <div className="p-3 sm:p-4 rounded-2xl border border-emerald-100 bg-emerald-50 text-center">
            <div className="text-xl font-bold text-emerald-700">{correct}</div>
            <div className="text-xs text-emerald-600 uppercase tracking-wider mt-1">Benar</div>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl border border-amber-100 bg-amber-50 text-center">
            <div className="text-xl font-bold text-amber-700">{incorrect}</div>
            <div className="text-xs text-amber-600 uppercase tracking-wider mt-1">Salah</div>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl border border-stone-100 bg-stone-50 text-center">
            <div className="text-xl font-bold text-stone-700">{unanswered}</div>
            <div className="text-xs text-stone-600 uppercase tracking-wider mt-1">Kosong</div>
          </div>
        </div>

        <div className="glass-panel p-4 sm:p-6">
          <h2 className="text-lg font-bold text-stone-800 mb-4">{isPaid ? 'Pembahasan Soal' : 'Kunci Jawaban'}</h2>
          {!isPaid && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Mode Free: kunci jawaban ditampilkan sebagai teks lengkap, tanpa penjelasan/fast-track.
              Penjelasan tersedia untuk peserta Berbayar.
            </div>
          )}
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

              let state: 'correct' | 'incorrect' | 'blank' | 'scored' = 'blank'
              if (!answered) state = 'blank'
              else if (isTKP) state = 'scored'
              else state = chosenLabel === correctOpt?.label ? 'correct' : 'incorrect'

              const stateStyle =
                state === 'correct'
                  ? { box: 'border-emerald-100 bg-emerald-50', text: 'text-emerald-700', label: 'Benar' }
                  : state === 'incorrect'
                    ? { box: 'border-red-100 bg-red-50', text: 'text-red-700', label: 'Salah' }
                    : state === 'scored'
                      ? { box: 'border-indigo-100 bg-indigo-50', text: 'text-indigo-700', label: 'Dinilai' }
                      : { box: 'border-stone-200 bg-stone-50', text: 'text-stone-500', label: 'Kosong' }

              return (
                <div key={aq.id} className={`p-3 sm:p-4 rounded-xl border ${stateStyle.box} animate-fade-in`}>
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-1">
                    <span className={`font-bold text-xs ${stateStyle.text}`}>
                      Soal {aq.position} — {stateStyle.label}
                      {isTKP && answered ? ` · Skor ${chosenOpt?.score ?? '-'}/5` : ''}
                    </span>
                    <span className="text-xs text-stone-400">
                      {category}
                      {subtopic ? ` · ${subtopic}` : ''}
                    </span>
                  </div>

                  <div className="text-sm text-stone-700 mb-3">{aq.question_version?.stem}</div>

                  <ul className="space-y-1.5 mb-3">
                    {options.map((option) => {
                      const isChosen = option.label === chosenLabel
                      const isKey = option.is_correct
                      const tone = isKey
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : isChosen
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : 'border-stone-200 bg-white/70 text-stone-600'
                      return (
                        <li key={option.id} className={`flex gap-2 rounded-lg border px-3 py-2 text-sm ${tone}`}>
                          <span className="font-semibold shrink-0">{option.label}.</span>
                          <span className="min-w-0 break-words">{option.text}</span>
                          <span className="ml-auto shrink-0 flex gap-1 text-xs">
                            {isChosen && (
                              <span className="rounded-full bg-stone-800 px-2 py-0.5 text-white">Jawaban Anda</span>
                            )}
                            {isKey && !isTKP && (
                              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-white">Kunci</span>
                            )}
                            {isTKP && typeof option.score === 'number' && option.score > 0 && (
                              <span className="text-stone-500">bobot {option.score}</span>
                            )}
                          </span>
                        </li>
                      )
                    })}
                  </ul>

                  <div className="text-sm text-stone-600 space-y-1">
                    <p>
                      <span className="text-stone-500">Jawaban Anda: </span>
                      {answered ? (
                        <span className="font-medium text-stone-800">
                          {chosenLabel}
                          {chosenOpt ? `. ${chosenOpt.text}` : ''}
                        </span>
                      ) : (
                        <span className="font-medium text-stone-500">Tidak dijawab</span>
                      )}
                    </p>
                    {isTKP ? (
                      <p>
                        <span className="text-stone-500">Bobot jawaban Anda: </span>
                        <span className="font-medium text-indigo-700">{chosenOpt?.score ?? '—'}</span>
                        <span className="text-stone-400"> (TKP dinilai berdasarkan bobot, tanpa kunci tunggal)</span>
                      </p>
                    ) : (
                      <p>
                        <span className="text-stone-500">Kunci jawaban: </span>
                        {correctOpt ? (
                          <span className="font-medium text-stone-800">
                            {correctOpt.label}. {correctOpt.text}
                          </span>
                        ) : (
                          <span className="font-medium text-stone-500">—</span>
                        )}
                      </p>
                    )}
                  </div>

                  {isPaid && aq.question_version?.explanation ? (
                    <div className="mt-3 rounded-lg bg-white/70 border border-stone-200 p-3 text-sm text-stone-600">
                      <span className="font-semibold text-stone-700">Penjelasan: </span>
                      {aq.question_version.explanation}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/dashboard"
            className="btn btn-primary px-8 sm:px-10 py-3 font-semibold shadow-lg shadow-amber-200/40"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
