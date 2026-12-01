'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { PaymentSupport } from '@/components/PaymentSupport'
import { authHeaders } from '@/lib/auth-client'

interface Plan {
  id: string
  code: string
  name: string
  price: number
  validity_days: number
  attempt_quota: number | null
  description: string | null
}

interface Order {
  id: string
  amount: number
  status: string
  created_at: string
  payment_url?: string | null
  plan: { code: string; name: string } | null
  entitlements: Array<{ id: string; expires_at: string }>
}

interface EntitlementRow {
  entitlement_id: string
  plan_code: string
  plan_name: string
  expires_at: string
  granted: number
  consumed: number
  remaining: number | null
}

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Menunggu pembayaran',
  SUCCESS: 'Lunas',
  FAILED: 'Gagal',
  EXPIRED: 'Kedaluwarsa',
  REFUNDED: 'Dikembalikan',
}

export default function PaketBerbayarPage() {
  const [authed, setAuthed] = useState<boolean | null>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [entitlements, setEntitlements] = useState<EntitlementRow[]>([])
  const [busyPlan, setBusyPlan] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [activeOrder, setActiveOrder] = useState<Order | null>(null)

  const loadAccount = useCallback(async () => {
    const [entRes, orderRes] = await Promise.all([
      fetch('/api/entitlements', { headers: authHeaders() }),
      fetch('/api/orders', { headers: authHeaders() }),
    ])
    if (entRes.ok) {
      const data = await entRes.json()
      setEntitlements(data.entitlements ?? [])
    }
    if (orderRes.ok) {
      const data = await orderRes.json()
      setOrders(data.orders ?? [])
    }
  }, [])

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('cpns_token') : null
    setAuthed(Boolean(token))
    fetch('/api/plans')
      .then((res) => res.json())
      .then((data) => setPlans(data.plans ?? []))
      .catch(() => setError('Gagal memuat paket berbayar'))
    if (token) void loadAccount()
  }, [loadAccount])

  const buy = async (plan: Plan) => {
    setBusyPlan(plan.id)
    setError('')
    setMessage('')
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ plan_id: plan.id }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.order) setActiveOrder(data.order)
        setError(data.error || 'Gagal membuat pesanan')
        await loadAccount()
        return
      }
      setActiveOrder(data.order)
      const paymentUrl: unknown = data.order?.payment_url
      if (typeof paymentUrl === 'string' && paymentUrl) {
        window.location.assign(paymentUrl)
        return
      }
      setMessage(
        data.reused
          ? 'Masih ada pesanan yang menunggu pembayaran; gunakan pesanan itu.'
          : 'Pesanan dibuat. Akses aktif setelah pembayaran diverifikasi.'
      )
      await loadAccount()
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setBusyPlan(null)
    }
  }

  const refresh = async () => {
    setMessage('Memeriksa status pesanan...')
    await loadAccount()
    if (activeOrder) {
      const res = await fetch('/api/orders', { headers: authHeaders() })
      if (res.ok) {
        const data = await res.json()
        const found = (data.orders ?? []).find((order: Order) => order.id === activeOrder.id)
        if (found) setActiveOrder(found)
      }
    }
    setMessage('Status diperbarui.')
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="border-b border-stone-200 bg-white/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center gap-3">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-stone-800 min-w-0">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 via-brand-500 to-sky-800 text-[8px] font-black text-white">
              CAT
            </span>
            <span className="truncate">Paket Berbayar</span>
          </Link>
          <Link href="/dashboard" className="btn btn-ghost text-sm shrink-0 whitespace-nowrap">
            ← Dashboard
          </Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <header>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 mb-2">
            Buka Semua Pembahasan
          </h1>
          <p className="text-stone-600 text-sm max-w-2xl">
            Peserta berbayar mendapat seluruh soal paket (bukan hanya 10), skor per kategori, dan
            pembahasan lengkap setiap jawaban. Kuota attempt mengikuti paket yang dibeli.
          </p>
        </header>

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {message}
          </p>
        )}

        {authed === false && (
          <div className="glass-panel p-6">
            <p className="text-stone-700 text-sm">
              Masuk atau daftar dulu untuk membeli paket berbayar.{' '}
              <Link href="/auth/login" className="text-accent-700 font-medium hover:text-accent-900">
                Masuk
              </Link>
            </p>
          </div>
        )}

        {entitlements.length > 0 && (
          <section className="glass-panel p-6">
            <h2 className="font-semibold text-stone-900 mb-3">Paket aktif Anda</h2>
            <ul className="space-y-2 text-sm text-stone-700">
              {entitlements.map((entitlement) => (
                <li key={entitlement.entitlement_id} className="flex flex-wrap justify-between gap-2">
                  <span>
                    {entitlement.plan_name}{' '}
                    <span className="text-stone-500">
                      · sisa {entitlement.remaining === null ? 'tak terbatas' : `${entitlement.remaining} attempt`}
                    </span>
                  </span>
                  <span className="text-stone-500">
                    berlaku sampai {new Date(entitlement.expires_at).toLocaleDateString('id-ID')}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="grid sm:grid-cols-2 gap-5">
          {plans.length === 0 ? (
            <p className="text-sm text-stone-600">Belum ada paket berbayar yang dijual.</p>
          ) : (
            plans.map((plan) => (
              <article key={plan.id} className="glass-panel p-6 flex flex-col">
                <span className="badge badge-stone font-mono self-start">{plan.code}</span>
                <h2 className="font-semibold text-stone-900 text-lg mt-3">{plan.name}</h2>
                {plan.description && <p className="text-sm text-stone-600 mt-1">{plan.description}</p>}
                <p className="text-2xl font-extrabold text-stone-900 mt-4">{rupiah.format(plan.price)}</p>
                <ul className="text-sm text-stone-600 mt-3 mb-5 flex-grow space-y-1">
                  <li>Berlaku {plan.validity_days} hari</li>
                  <li>{plan.attempt_quota === null ? 'Attempt tak terbatas' : `${plan.attempt_quota} attempt`}</li>
                  <li>Pembahasan lengkap semua jawaban</li>
                </ul>
                <button
                  onClick={() => buy(plan)}
                  disabled={authed === false || busyPlan !== null}
                  className="btn btn-primary w-full py-3 text-sm font-semibold disabled:opacity-50"
                >
                  {busyPlan === plan.id ? 'Membuat pesanan...' : 'Beli paket'}
                </button>
              </article>
            ))
          )}
        </section>

        {activeOrder && (
          <section className="glass-panel p-6">
            <div className="flex flex-wrap justify-between items-start gap-3">
              <div>
                <h2 className="font-semibold text-stone-900">Pesanan aktif</h2>
                <p className="text-xs text-stone-500 font-mono break-all mt-1">{activeOrder.id}</p>
              </div>
              <span className={`badge ${activeOrder.status === 'SUCCESS' ? 'badge-emerald' : 'badge-amber'}`}>
                {STATUS_LABEL[activeOrder.status] ?? activeOrder.status}
              </span>
            </div>
            <p className="text-sm text-stone-700 mt-3">
              {activeOrder.plan?.name} · {rupiah.format(activeOrder.amount)}
            </p>
            <p className="text-sm text-stone-600 mt-2">
              {activeOrder.status === 'SUCCESS'
                ? 'Pembayaran terverifikasi. Akses berbayar sudah aktif.'
                : activeOrder.payment_url
                  ? 'Selesaikan pembayaran di halaman Midtrans. Akses aktif otomatis setelah notifikasi pembayaran tervalidasi.'
                  : 'Pembayaran online belum tersedia. Hubungi admin untuk verifikasi manual setelah transfer.'}
            </p>
            <div className="flex flex-wrap gap-3 mt-4">
              {activeOrder.status === 'PENDING' && activeOrder.payment_url && (
                <a
                  href={activeOrder.payment_url}
                  className="btn btn-primary px-4 py-2 text-sm"
                >
                  Lanjutkan pembayaran
                </a>
              )}
              <button onClick={refresh} className="btn btn-outline px-4 py-2 text-sm">
                Periksa status
              </button>
            </div>
          </section>
        )}

        <PaymentSupport />

        {orders.length > 0 && (
          <section className="glass-panel p-6">
            <h2 className="font-semibold text-stone-900 mb-3">Riwayat pesanan</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[520px]">
                <thead className="text-left text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="pb-2 font-medium">Paket</th>
                    <th className="pb-2 font-medium">Nominal</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Tanggal</th>
                    <th className="pb-2 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-t border-stone-200">
                      <td className="py-2 text-stone-700">{order.plan?.name ?? '—'}</td>
                      <td className="py-2 text-stone-600">{rupiah.format(order.amount)}</td>
                      <td className="py-2 text-stone-600">{STATUS_LABEL[order.status] ?? order.status}</td>
                      <td className="py-2 text-stone-500 text-xs">
                        {new Date(order.created_at).toLocaleString('id-ID')}
                      </td>
                      <td className="py-2 text-xs">
                        {order.status === 'PENDING' && order.payment_url ? (
                          <a
                            href={order.payment_url}
                            className="font-medium text-accent-700 underline decoration-accent-300 underline-offset-2 hover:text-accent-900"
                          >
                            Lanjutkan pembayaran
                          </a>
                        ) : (
                          <span className="text-stone-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
