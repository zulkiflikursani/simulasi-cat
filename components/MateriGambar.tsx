'use client'

import { useEffect, useState } from 'react'
import { authHeaders } from '@/lib/auth-client'

/**
 * Gambar modul diambil lewat fetch bertoken lalu ditampilkan sebagai blob,
 * sehingga tidak ada URL gambar yang bisa dibuka atau disimpan langsung.
 * Gambar tidak bisa diseret, diklik kanan, atau dipilih.
 */
export function MateriGambar({
  berkas,
  alt,
  keterangan,
}: {
  berkas: string
  alt: string
  keterangan?: string
}) {
  const [url, setUrl] = useState('')
  const [gagal, setGagal] = useState(false)

  useEffect(() => {
    let aktif = true
    let objectUrl = ''

    fetch(`/api/materi/aset/${encodeURIComponent(berkas)}`, { headers: authHeaders() })
      .then(async (res) => {
        if (!res.ok) throw new Error('Gagal memuat gambar')
        const blob = await res.blob()
        objectUrl = URL.createObjectURL(blob)
        if (aktif) setUrl(objectUrl)
      })
      .catch(() => {
        if (aktif) setGagal(true)
      })

    return () => {
      aktif = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [berkas])

  if (gagal) {
    return (
      <p className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-500">
        Gambar tidak dapat dimuat.
      </p>
    )
  }

  return (
    <figure className="my-5">
      <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-white">
        {url ? (
          <img
            src={url}
            alt={alt}
            draggable={false}
            onContextMenu={(event) => event.preventDefault()}
            onDragStart={(event) => event.preventDefault()}
            className="pointer-events-none mx-auto h-auto w-full max-w-xl select-none"
          />
        ) : (
          <div className="h-32 animate-pulse-soft bg-stone-100" aria-hidden="true" />
        )}
        <span className="absolute inset-x-0 bottom-0 select-none bg-white/70 py-1 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
          Materi berbayar · dilarang diunduh
        </span>
      </div>
      {keterangan && <figcaption className="mt-2 text-xs text-stone-500">{keterangan}</figcaption>}
    </figure>
  )
}
