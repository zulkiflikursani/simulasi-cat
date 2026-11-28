'use client'

import { use, useState, useEffect, useCallback, useRef } from 'react'
import { sessionHeaders } from '@/lib/auth-client'
import { questionImageAlt, questionImageSrc } from '@/lib/question-image'
import { OptionMedia } from '@/components/OptionMedia'

interface Question {
  id: string
  stem: string
  image_url: string | null
  image_alt_text: string | null
  options: Array<{ id: string; label: string; text: string }>
  position: number
}

interface AttemptData {
  id: string
  status?: string
  ends_at: string
  question_count: number
  attempt_questions: Array<{
    id: string
    position: number
    question_version: {
      id: string
      stem: string
      image_url: string | null
      image_alt_text: string | null
      options: Array<{ id: string; label: string; text: string }>
    }
  }>
}

export default function ExamPage({
  params,
}: {
  params: Promise<{ attemptId: string }>
}) {
  const { attemptId } = use(params)
  const [questions, setQuestions] = useState<Question[]>([])
  const [endsAt, setEndsAt] = useState('')
  const [questionCount, setQuestionCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [saved, setSaved] = useState<Set<string>>(new Set())
  const submittedRef = useRef(false)

  useEffect(() => {
    const fetchAttempt = async () => {
      try {
        const res = await fetch(`/api/attempts/${attemptId}`, {
          headers: sessionHeaders(),
        })
        if (res.ok) {
          const data = await res.json()
          const attempt: AttemptData = data.attempt
          // Attempt yang sudah selesai (submit/auto-submit) langsung menuju halaman hasil.
          if (attempt.status && attempt.status !== 'STARTED') {
            window.location.href = `/hasil/${attemptId}`
            return
          }
          setEndsAt(attempt.ends_at)
          setQuestionCount(attempt.question_count)
          setQuestions(
            attempt.attempt_questions.map((aq) => ({
              id: aq.question_version.id,
              stem: aq.question_version.stem,
              image_url: aq.question_version.image_url ?? null,
              image_alt_text: aq.question_version.image_alt_text ?? null,
              // Opsi sudah berurutan A–E dari server.
              options: aq.question_version.options.map((o) => ({
                id: o.id,
                label: o.label,
                text: o.text,
              })),
              position: aq.position,
            }))
          )
        }
      } catch (e) {
        console.error('Gagal memuat soal:', e)
      } finally {
        setLoading(false)
      }
    }
    fetchAttempt()
  }, [attemptId])

  // Submit sekali saja (tombol atau auto saat timer habis)
  const submitExam = useCallback(async () => {
    if (submittedRef.current) return
    submittedRef.current = true
    setSubmitting(true)
    try {
      const res = await fetch(`/api/attempts/${attemptId}`, {
        method: 'POST',
        headers: sessionHeaders(),
      })
      if (res.ok) {
        if (typeof window !== 'undefined') {
          window.location.href = `/hasil/${attemptId}`
        }
      } else {
        const err = await res.json().catch(() => null)
        alert(err?.error || 'Gagal mengirim ujian')
        setSubmitting(false)
        submittedRef.current = false
      }
    } catch {
      alert('Gagal mengirim ujian (koneksi). Silakan segarkan halaman.')
      setSubmitting(false)
      submittedRef.current = false
    }
  }, [attemptId])

  useEffect(() => {
    const updateTimer = () => {
      if (!endsAt) return
      const now = Date.now()
      const end = new Date(endsAt).getTime()
      const diff = Math.max(0, Math.floor((end - now) / 1000))
      setTimeLeft(diff)
      if (diff <= 0) {
        // Waktu habis: kirim otomatis (submitExam punya guard anti-dobel)
        void submitExam()
      }
    }
    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [endsAt, submitExam])

  const formatTime = (seconds: number | null) => {
    if (seconds === null) return '--:--'
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const saveAnswer = useCallback(
    async (questionVersionId: string, label: string) => {
      setAnswers((prev) => ({ ...prev, [questionVersionId]: label }))
      try {
        const res = await fetch(`/api/attempts/${attemptId}/answers`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...sessionHeaders() },
          body: JSON.stringify({ question_version_id: questionVersionId, option_label: label }),
        })
        if (res.ok) {
          setSaved((prev) => new Set([...prev, questionVersionId]))
        } else {
          const err = await res.json().catch(() => null)
          // Waktu habis / ujian sudah ditutup server: jawaban tidak lagi diterima.
          if (err?.code === 'ATTEMPT_EXPIRED' || err?.code === 'ATTEMPT_FINISHED') {
            window.location.href = `/hasil/${attemptId}`
            return
          }
          console.error('Gagal menyimpan jawaban:', err?.error)
        }
      } catch (e) {
        console.error('Gagal menyimpan jawaban:', e)
      }
    },
    [attemptId]
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void submitExam()
  }

  if (loading || !questions.length) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="glass-panel p-8 text-center">
          <div className="text-stone-500 animate-pulse-soft">Memuat soal...</div>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentIndex]

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="glass-panel p-8 text-center">
          <div className="text-stone-500 animate-pulse-soft">Memuat soal...</div>
        </div>
      </div>
    )
  }

  const isLast = currentIndex === questions.length - 1
  const isFirst = currentIndex === 0
  const answered = !!answers[currentQuestion.id]
  const warning = timeLeft !== null && timeLeft <= 300 && timeLeft > 0
  const progress = ((currentIndex + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-stone-50 relative">
      <header className="border-b border-stone-200 bg-white/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="hidden sm:flex w-7 h-7 shrink-0 rounded-xl bg-brand-500 items-center justify-center text-white text-[9px] font-bold leading-none">
              {attemptId.slice(-2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-stone-800 text-sm tracking-tight truncate">Simulasi Ujian</h1>
              <p className="text-xs text-stone-500 truncate">
                <span className="hidden sm:inline">Attempt {attemptId.slice(-6)} · </span>
                {questionCount} soal
              </p>
            </div>
          </div>
          <div
            className={`text-right shrink-0 ${warning ? 'text-amber-600 font-bold' : 'text-stone-500'}`}
          >
            <div className="text-xl sm:text-2xl font-mono font-bold md:text-3xl">{formatTime(timeLeft)}</div>
            <div className="text-[10px] sm:text-xs uppercase tracking-wider">
              {warning ? 'Waktu hampir habis' : 'Waktu tersisa'}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="w-full h-2 rounded-full bg-stone-200 mb-6 sm:mb-8 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-400 to-brand-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 min-w-0">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4 sm:mb-6">
              <span className="badge badge-stone px-3 py-1.5 text-xs">
                Soal {currentIndex + 1} dari {questions.length}
              </span>
              <div className="flex items-center gap-2 text-sm text-stone-500">
                <span className={`w-1.5 h-1.5 rounded-full ${answered ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                {answered ? 'Tersimpan' : 'Belum dijawab'}
              </div>
            </div>

            <div className="lg:hidden w-full max-w-full mb-4 overflow-x-auto pb-1">
              <div className="flex gap-1.5 px-1">
                {questions.map((q, i) => {
                  const isActive = i === currentIndex
                  const isAnswered = !!answers[q.id]
                  return (
                    <button
                      key={q.id}
                      type="button"
                      aria-label={`Soal ${i + 1}${isAnswered ? ' (tersimpan)' : ''}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`nav-dot h-8 w-8 shrink-0 text-xs ${isActive ? 'nav-dot-active' : isAnswered ? 'nav-dot-answered' : 'nav-dot-default'}`}
                      onClick={() => setCurrentIndex(i)}
                    >
                      {i + 1}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="glass-panel p-5 sm:p-8 mb-6 sm:mb-8 min-h-[9rem] sm:min-h-[16rem]">
              <div className="prose prose-stone max-w-none text-stone-800 leading-relaxed text-base sm:text-lg whitespace-pre-wrap">
                {currentQuestion.stem}
              </div>
              {questionImageSrc(currentQuestion.image_url) && (
                <figure className="mt-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={questionImageSrc(currentQuestion.image_url) ?? ''}
                    alt={questionImageAlt(currentQuestion.image_alt_text, `Gambar pola soal ${currentIndex + 1}`)}
                    className="mx-auto h-auto w-full max-w-[420px] rounded-xl border border-stone-200 bg-white"
                  />
                </figure>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid md:grid-cols-2 gap-4">
                {currentQuestion.options.map((opt) => {
                  const isSelected = answers[currentQuestion.id] === opt.label
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => saveAnswer(currentQuestion.id, opt.label)}
                      className={`option-card border p-4 text-left w-full ${isSelected ? 'option-card-selected' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-bold text-stone-800 mt-0.5 select-none">
                          {opt.label}.
                        </span>
                        <span className="text-stone-700 leading-relaxed">
                          <OptionMedia
                            questionImage={currentQuestion.image_url}
                            label={opt.label}
                            text={opt.text}
                          />
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-stone-200 flex flex-wrap justify-between items-center gap-3">
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  {isFirst ? (
                    <button disabled className="btn btn-outline opacity-50 cursor-not-allowed">
                      Sebelumnya
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setCurrentIndex((i) => i - 1)}
                    >
                      Sebelumnya
                    </button>
                  )}
                  {isLast ? (
                    <button
                      type="submit"
                      className="btn btn-primary px-8 py-3"
                      disabled={submitting}
                    >
                      {submitting ? 'Mengirim...' : 'Selesai & Lihat Hasil'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setCurrentIndex((i) => i + 1)}
                    >
                      Selanjutnya
                    </button>
                  )}
                </div>
                <div className="text-xs text-stone-400 italic">
                  Jawaban otomatis tersimpan saat memilih opsi
                </div>
              </div>
            </form>
          </div>

          <div className="lg:col-span-4 hidden lg:block">
            <div className="glass-panel p-6 sticky top-24">
              <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-4">
                Navigasi Soal
              </h3>
              <div className="grid grid-cols-5 gap-2 mb-6">
                {questions.map((q, i) => {
                  const isActive = i === currentIndex
                  const isAnswered = !!answers[q.id]
                  return (
                    <button
                      key={q.id}
                      type="button"
                      className={`nav-dot h-8 leading-none ${isActive ? 'nav-dot-active' : isAnswered ? 'nav-dot-answered' : 'nav-dot-default'}`}
                      onClick={() => setCurrentIndex(i)}
                    >
                      {i + 1}
                    </button>
                  )
                })}
              </div>
              <div className="flex gap-2 text-xs">
                <span className="flex items-center gap-1 text-stone-500">
                  <span className="w-2 h-2 rounded-full bg-stone-800" />
                  Sedang dikerjakan
                </span>
                <span className="flex items-center gap-1 text-stone-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  Tersimpan
                </span>
              </div>
            </div>

            <div className="glass-panel p-6 mt-6">
              <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-3">
                Statistik Sementara
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Total Soal</span>
                  <span className="font-medium text-stone-800">{questions.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Terjawab</span>
                  <span className="font-medium text-emerald-700">
                    {Object.keys(answers).length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Kosong</span>
                  <span className="font-medium text-stone-700">
                    {questions.length - Object.keys(answers).length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}