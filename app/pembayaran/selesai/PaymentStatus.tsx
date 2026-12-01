'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { authHeaders } from '@/lib/auth-client'

interface OrderRow {
  id: string
  amount: number
  status: string
  created_at: string
  plan: { name: string } | null
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Menunggu pembayaran',
  SUCCESS: 'Lunas',
  FAILED: 'Gagal',
  EXPIRED: 'Kedaluwarsa',
  REFUNDED: 'Dikembalikan',
}

const REPORTED_LABEL: Record<string, string> = {
  settlement: 'pembayaran diterima',
  capture: 'pembayaran diterima',
  pending: 'menunggu pembayaran',
  expire: 'kedaluwarsa',
  cancel: 'dibatalkan',
  deny: 'ditolak',
  failure: 'gagal',
  refund: 'dikembalikan',
}

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export default function PaymentStatus({
  orderId,
  reportedStatus,
}: {
  orderId: string
  reportedStatus: string
}) {
  const [order, setOrder] = useState<OrderRow | null>(null)
  const [message, setMessage] = useState('')
  const [needLogin, setNeedLogin] = useState(false)
  const [checking, setChecking] = useState(true)

  /**
   * `syncWithMidtrans` meminta server mengambil status langsung dari Midtrans.
   * Parameter redirect hanya memicu pemeriksaan; aktivasi tetap diputuskan
   * server setelah status Midtrans tervalidasi.
   */
  const check = useCallback(
    async (syncWithMidtrans = false): Promise<string | null> => {
      if (!orderId) {
        setChecking(false)
        setMessage('Tidak ada pesanan yang diperiksa. Buka halaman ini dari tautan pembayaran Midtrans.')
        return null
      }
      if (!localStorage.getItem('cpns_token')) {
        setChecking(false)
        setNeedLogin(true)
        setMessage('Masuk dengan akun yang sama untuk melihat status pesanan ini.')
        return null
      }

      setChecking(true)
      try {
        if (syncWithMidtrans) {
          await fetch('/api/payments/sync', {
            method: 'POST',
            headers: { ...authHeaders(), 'Content-Type': 'application/json' },
            body: JSON.stringify({ order_id: orderId }),
          }).catch(() => null)
        }

        const res = await fetch('/api/orders', { headers: authHeaders() })
        if (!res.ok) {
          setMessage('Gagal memeriksa status pesanan. Coba lagi sebentar.')
          return null
        }
        const data = await res.json()
        const found = (data.orders ?? []).find((row: OrderRow) => row.id === orderId) ?? null
        setOrder(found)
        setMessage(found ? '' : 'Pesanan tidak ditemukan pada akun ini.')
        return found?.status ?? null
      } catch {
        setMessage('Gagal terhubung ke server. Coba lagi sebentar.')
        return null
      } finally {
        setChecking(false)
      }
    },
    [orderId]
  )

  // Midtrans melaporkan pembayaran selesai di redirect: periksa ulang ke server
  // beberapa kali agar notifikasi webhook yang terlambat tetap tertangkap.
  const reportedPaid = reportedStatus === 'settlement' || reportedStatus === 'capture'

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const run = async (attempt: number) => {
      const status = await check(attempt === 0 ? reportedPaid : true)
      if (cancelled) return
      if (reportedPaid && status === 'PENDING' && attempt < 3) {
        timer = setTimeout(() => void run(attempt + 1), 4000)
      }
    }

    void run(0)

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [check, reportedPaid])

  const reported = REPORTED_LABEL[reportedStatus] ?? ''

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 mb-2">
          {order?.status === 'SUCCESS' ? 'Pembayaran diterima' : 'Status pembayaran'}
        </h1>
        <p className="text-stone-600 text-sm max-w-2xl">
          Akses berbayar aktif otomatis setelah notifikasi pembayaran dari Midtrans tervalidasi
          server. Halaman ini hanya menampilkan status, bukan sumber aktivasi.
        </p>
      </header>

      {reported && (
        <p className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-600">
          Midtrans melaporkan: {reported}.
        </p>
      )}

      {message && (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {message}
        </p>
      )}

      {needLogin && (
        <div className="glass-panel p-6">
          <Link href="/auth/login" className="btn btn-primary px-4 py-2 text-sm">
            Masuk
          </Link>
        </div>
      )}

      {order && (
        <section className="glass-panel p-6">
          <div className="flex flex-wrap justify-between items-start gap-3">
            <div>
              <h2 className="font-semibold text-stone-900">{order.plan?.name ?? 'Paket berbayar'}</h2>
              <p className="text-xs text-stone-500 font-mono break-all mt-1">{order.id}</p>
            </div>
            <span className={`badge ${order.status === 'SUCCESS' ? 'badge-emerald' : 'badge-amber'}`}>
              {STATUS_LABEL[order.status] ?? order.status}
            </span>
          </div>

          <p className="text-sm text-stone-700 mt-3">{rupiah.format(order.amount)}</p>
          <p className="text-sm text-stone-600 mt-2">
            {order.status === 'SUCCESS'
              ? 'Pembayaran terverifikasi. Akses berbayar sudah aktif; buka paket untuk mulai latihan.'
              : reportedPaid
                ? 'Server belum mencatat pelunasan pesanan ini. Tekan Periksa status untuk mengambil status terbaru langsung dari Midtrans.'
                : 'Jika Anda baru menyelesaikan pembayaran, status biasanya berubah dalam beberapa detik. Muat ulang status di bawah.'}
          </p>

          <div className="flex flex-wrap gap-3 mt-4">
            <button
              type="button"
              onClick={() => void check(true)}
              disabled={checking}
              className="btn btn-outline px-4 py-2 text-sm disabled:opacity-50"
            >
              {checking ? 'Memeriksa...' : 'Periksa status'}
            </button>
            <Link href="/paket" className="btn btn-primary px-4 py-2 text-sm">
              Buka paket
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
