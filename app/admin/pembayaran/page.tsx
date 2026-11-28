'use client'

import { useCallback, useEffect, useState } from 'react'
import { authHeaders } from '@/lib/auth-client'

interface AdminOrder {
  id: string
  amount: number
  status: string
  created_at: string
  user: { email: string; name: string | null } | null
  plan: { code: string; name: string } | null
  payments: Array<{ provider: string; status: string; provider_payment_id: string | null }>
  entitlements: Array<{ id: string; expires_at: string; granted_attempts: number; consumed_attempts: number }>
}

interface AdminPlan {
  id: string
  code: string
  name: string
  price: number
  validity_days: number
  attempt_quota: number | null
}

interface PaymentsResponse {
  orders: AdminOrder[]
  total: number
  stats: { pending: number; success: number; active_entitlements: number }
  plans: AdminPlan[]
}

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Menunggu',
  SUCCESS: 'Lunas',
  FAILED: 'Gagal',
  EXPIRED: 'Kedaluwarsa',
  REFUNDED: 'Refund',
}

export default function AdminPembayaranPage() {
  const [data, setData] = useState<PaymentsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [grantEmail, setGrantEmail] = useState('')
  const [grantPlan, setGrantPlan] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/payments', { headers: authHeaders() })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error || 'Gagal memuat pembayaran')
      setData(body)
      setGrantPlan((current) => current || body.plans?.[0]?.id || '')
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat pembayaran')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const send = async (payload: Record<string, string>, busyKey: string) => {
    setBusy(busyKey)
    setError('')
    setMessage('')
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ ...payload, reason }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(body.error || 'Gagal memproses')
        return
      }
      setMessage(body.activation?.status === 'ALREADY_ACTIVE' ? 'Order ini sudah aktif sebelumnya.' : 'Berhasil diproses.')
      setReason('')
      await load()
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">Pembayaran & Akses</h1>
        <p className="text-sm text-stone-500 mt-1">
          Cocokkan pesanan gateway dengan entitlement. Setiap tindakan wajib beralasan dan tercatat di audit.
        </p>
      </div>

      {message && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {data && (
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { label: 'Menunggu pembayaran', value: data.stats.pending },
            { label: 'Pesanan lunas', value: data.stats.success },
            { label: 'Entitlement aktif', value: data.stats.active_entitlements },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-stone-500">{item.label}</p>
              <p className="text-2xl font-extrabold text-stone-900 mt-1">{item.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-stone-200 bg-white p-4">
        <label htmlFor="reason" className="label text-xs">
          Alasan tindakan (wajib, minimal 5 karakter)
        </label>
        <input
          id="reason"
          className="input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="mis. verifikasi mutasi bank 27/11"
        />
      </div>

      {loading ? (
        <p className="text-sm text-stone-500">Memuat pembayaran...</p>
      ) : !data || data.orders.length === 0 ? (
        <p className="rounded-xl border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">
          Belum ada pesanan.
        </p>
      ) : (
        <>
        <div className="lg:hidden space-y-3">
          {data.orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-stone-200 bg-white p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-stone-800 break-words">
                    {order.user?.name ?? '—'}
                  </p>
                  <p className="text-xs text-stone-500 break-all">{order.user?.email ?? '—'}</p>
                </div>
                <span
                  className={`badge shrink-0 ${order.status === 'SUCCESS' ? 'badge-emerald' : 'badge-stone'}`}
                >
                  {STATUS_LABEL[order.status] ?? order.status}
                </span>
              </div>
              <p className="text-xs text-stone-400 font-mono break-all line-clamp-2">{order.id}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-600">
                <span>{order.plan?.name ?? '—'}</span>
                <span className="font-medium text-stone-800">{rupiah.format(order.amount)}</span>
                <span className="text-stone-400">
                  {new Date(order.created_at).toLocaleString('id-ID')}
                </span>
              </div>
              <p className="text-xs text-stone-600">
                Akses:{' '}
                {order.entitlements.length === 0
                  ? '—'
                  : order.entitlements
                      .map(
                        (entitlement) =>
                          `${entitlement.consumed_attempts}/${entitlement.granted_attempts} s.d. ${new Date(
                            entitlement.expires_at
                          ).toLocaleDateString('id-ID')}`
                      )
                      .join(', ')}
              </p>
              {order.status === 'PENDING' && (
                <button
                  onClick={() => send({ action: 'MARK_PAID', order_id: order.id }, order.id)}
                  disabled={busy !== null || reason.trim().length < 5}
                  className="btn btn-primary text-xs py-2 px-3 disabled:opacity-50"
                >
                  {busy === order.id ? 'Memproses...' : 'Tandai lunas'}
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="hidden lg:block rounded-xl border border-stone-200 bg-white overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="text-left text-xs uppercase tracking-wide text-stone-500 bg-stone-50">
              <tr>
                <th className="px-4 py-3 font-medium">Peserta</th>
                <th className="px-4 py-3 font-medium">Paket</th>
                <th className="px-4 py-3 font-medium text-right">Nominal</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Akses</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.orders.map((order) => (
                <tr key={order.id} className="border-t border-stone-100 align-top">
                  <td className="px-4 py-3 max-w-[220px]">
                    <p className="text-stone-800">{order.user?.name ?? '—'}</p>
                    <p className="text-xs text-stone-500">{order.user?.email ?? '—'}</p>
                    <p className="text-xs text-stone-400 font-mono break-all line-clamp-2">{order.id}</p>
                  </td>
                  <td className="px-4 py-3 text-stone-700">{order.plan?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-right text-stone-700">{rupiah.format(order.amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${order.status === 'SUCCESS' ? 'badge-emerald' : 'badge-stone'}`}>
                      {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                    <p className="text-xs text-stone-400 mt-1">
                      {new Date(order.created_at).toLocaleString('id-ID')}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600">
                    {order.entitlements.length === 0
                      ? '—'
                      : order.entitlements
                          .map(
                            (entitlement) =>
                              `${entitlement.consumed_attempts}/${entitlement.granted_attempts} s.d. ${new Date(
                                entitlement.expires_at
                              ).toLocaleDateString('id-ID')}`
                          )
                          .join(', ')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {order.status === 'PENDING' ? (
                      <button
                        onClick={() => send({ action: 'MARK_PAID', order_id: order.id }, order.id)}
                        disabled={busy !== null || reason.trim().length < 5}
                        className="btn btn-primary text-xs py-1.5 px-3 disabled:opacity-50"
                      >
                        {busy === order.id ? 'Memproses...' : 'Tandai lunas'}
                      </button>
                    ) : (
                      <span className="text-xs text-stone-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <section className="card p-6">
        <h2 className="text-sm font-semibold text-stone-800 mb-3">Beri akses manual</h2>
        <div className="grid sm:grid-cols-3 gap-3 items-end">
          <div>
            <label htmlFor="grant-email" className="label text-xs">
              Email peserta
            </label>
            <input
              id="grant-email"
              className="input"
              value={grantEmail}
              onChange={(e) => setGrantEmail(e.target.value)}
              placeholder="peserta@contoh.com"
            />
          </div>
          <div>
            <label htmlFor="grant-plan" className="label text-xs">
              Paket
            </label>
            <select
              id="grant-plan"
              className="input"
              value={grantPlan}
              onChange={(e) => setGrantPlan(e.target.value)}
            >
              {(data?.plans ?? []).map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={async () => {
              const res = await fetch(
                `/api/admin/users?q=${encodeURIComponent(grantEmail.trim())}`,
                { headers: authHeaders() }
              )
              const body = await res.json()
              const user = (body.users ?? []).find(
                (candidate: { email: string }) =>
                  candidate.email.toLowerCase() === grantEmail.trim().toLowerCase()
              )
              if (!user) {
                setError('Pengguna dengan email tersebut tidak ditemukan')
                return
              }
              await send({ action: 'GRANT', user_id: user.id, plan_id: grantPlan }, 'grant')
            }}
            disabled={busy !== null || reason.trim().length < 5 || !grantEmail || !grantPlan}
            className="btn btn-outline py-2.5 disabled:opacity-50"
          >
            {busy === 'grant' ? 'Memberi akses...' : 'Beri entitlement'}
          </button>
        </div>
      </section>
    </div>
  )
}
