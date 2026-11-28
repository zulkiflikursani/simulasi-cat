'use client'

import { useState } from 'react'
import { optionImageSrc } from '@/lib/question-image'

/**
 * Opsi soal figural ditampilkan sebagai gambar. Bila berkas opsi tidak tersedia,
 * teks opsi tetap dipakai agar soal tidak kehilangan pilihan.
 */
export function OptionMedia({
  questionImage,
  label,
  text,
}: {
  questionImage: string | null | undefined
  label: string
  text: string
}) {
  const [failed, setFailed] = useState(false)
  const src = optionImageSrc(questionImage, label)

  if (!src || failed) {
    return <span className="leading-relaxed">{text}</span>
  }

  return (
    <span className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={text}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-24 w-24 shrink-0 rounded-lg border border-stone-200 bg-white"
      />
      <span className="sr-only">{text}</span>
    </span>
  )
}
