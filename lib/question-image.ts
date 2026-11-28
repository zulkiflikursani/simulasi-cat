/**
 * Gambar soal figural disimpan di bank sebagai path relatif ("assets/figural/x.svg").
 * File aslinya ada di folder assets/ dan disalin ke public/assets agar bisa disajikan.
 */
export function questionImageSrc(url: string | null | undefined): string | null {
  if (!url) return null
  if (/^https?:\/\//i.test(url)) return url
  return `/${url.replace(/^\/+/, '')}`
}

export function questionImageAlt(alt: string | null | undefined, fallback: string): string {
  return alt && alt.trim() ? alt : fallback
}

/**
 * Opsi soal figural memakai gambar turunan: <nama-soal>-<label>.svg
 * (dibuat oleh scripts/generate-figural-options.mjs).
 */
export function optionImageSrc(
  questionImageUrl: string | null | undefined,
  label: string
): string | null {
  if (!questionImageUrl || !/\.svg$/i.test(questionImageUrl)) return null
  return questionImageSrc(`${questionImageUrl.replace(/\.svg$/i, '')}-${label}.svg`)
}
