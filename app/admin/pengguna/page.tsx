'use client'

import { useCallback, useEffect, useState } from 'react'
import { authHeaders } from '@/lib/auth-client'

interface AdminUser {
  id: string
  email: string
  name: string | null
  status: string
  role: string
  email_verified_at: string | null
  created_at: string
  free_grant: { granted_attempts: number; consumed_attempts: number } | null
  orders: Array<{
    id: string
    amount: number
    status: string
    created_at: string
    plan: { code: string; name: string } | null
  }>
  _count: { attempts: number; device_bindings: number }
}

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const PAYMENT_LABEL: Record<string, string> = {
  PENDING: 'Menunggu',
  SUCCESS: 'Lunas',
  FAILED: 'Gagal',
  EXPIRED: 'Kedaluwarsa',
  REFUNDED: 'Refund',
}

export default function AdminPenggunaPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [q, setQ] = useState('')
  const [appliedQ, setAppliedQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [verifying, setVerifying] = useState<{ userId: string; orderId: string } | null>(null)
  const [verifyReason, setVerifyReason] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (appliedQ) params.set('q', appliedQ)
      const res = await fetch(`/api/admin/users?${params}`, { headers: authHeaders() })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memuat pengguna')
      setUsers(data.users || [])
      setTotal(data.total || 0)
      setPageSize(data.page_size || 25)
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat pengguna')
    } finally {
      setLoading(false)
    }
  }, [page, appliedQ])

  useEffect(() => {
    void load()
  }, [load])

  const patch = async (user: AdminUser, payload: { status?: string; role?: string }) => {
    setBusy(user.id)
    setMessage('')
    setError('')
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ id: user.id, ...payload }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Gagal mengubah pengguna')
      setMessage(`${user.email} diperbarui`)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengubah pengguna')
    } finally {
      setBusy(null)
    }
  }

  const verifyEmail = async (user: AdminUser) => {
    setBusy(user.id)
    setMessage('')
    setError('')
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ id: user.id, action: 'VERIFY_EMAIL' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Gagal memverifikasi email')
      setMessage(`Email ${user.email} diverifikasi manual. Pengguna sekarang bisa masuk.`)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memverifikasi email')
    } finally {
      setBusy(null)
    }
  }

  const verifyPayment = async (userId: string, orderId: string) => {
    const reason = verifyReason.trim()
    if (reason.length < 5) {
      setError('Alasan verifikasi wajib diisi minimal 5 karakter')
      return
    }
    setBusy(userId)
    setMessage('')
    setError('')
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ action: 'MARK_PAID', order_id: orderId, reason }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Gagal memverifikasi pembayaran')
      setMessage(
        data.activation?.status === 'ALREADY_ACTIVE'
          ? 'Pesanan ini sudah aktif sebelumnya.'
          : 'Pembayaran diverifikasi dan akses peserta diaktifkan.'
      )
      setVerifying(null)
      setVerifyReason('')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memverifikasi pembayaran')
    } finally {
      setBusy(null)
    }
  }

  const renderPayments = (user: AdminUser) => {
    if (user.orders.length === 0) {
      return <p className="text-xs text-stone-400">Belum ada pesanan.</p>
    }
    return (
      <div className="space-y-1.5">
        {user.orders.map((order) => (
          <div key={order.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="text-stone-600">{order.plan?.name ?? '—'}</span>
            <span className="text-stone-700">{rupiah.format(order.amount)}</span>
            <span
              className={`badge ${
                order.status === 'SUCCESS'
                  ? 'badge-emerald'
                  : order.status === 'PENDING'
                    ? 'badge-brand'
                    : 'badge-stone'
              }`}
            >
              {PAYMENT_LABEL[order.status] ?? order.status}
            </span>
            {order.status === 'PENDING' && (
              <button
                type="button"
                onClick={() => {
                  setVerifying({ userId: user.id, orderId: order.id })
                  setVerifyReason('')
                }}
                disabled={busy !== null}
                className="font-medium text-accent-700 hover:text-accent-700 disabled:opacity-50"
              >
                Verifikasi
              </button>
            )}
          </div>
        ))}
        {verifying?.userId === user.id && (
          <div className="rounded-lg border border-accent-200 bg-accent-50/60 p-2.5 space-y-2">
            <p className="label text-xs">Alasan verifikasi (wajib, minimal 5 karakter)</p>
            <input
              aria-label={`Alasan verifikasi ${user.email}`}
              className="input text-xs py-2"
              value={verifyReason}
              onChange={(e) => setVerifyReason(e.target.value)}
              placeholder="mis. mutasi BCA 28/11 Rp149.000"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => verifyPayment(user.id, verifying.orderId)}
                disabled={busy !== null || verifyReason.trim().length < 5}
                className="btn btn-primary text-xs py-2 px-3 disabled:opacity-50"
              >
                {busy === user.id ? 'Memverifikasi...' : 'Tandai lunas'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setVerifying(null)
                  setVerifyReason('')
                }}
                className="btn btn-outline text-xs py-2 px-3"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">Pengguna</h1>
        <p className="text-sm text-stone-500 mt-1">
          {total} akun. Verifikasi email pendaftar secara manual saat kode OTP tidak sampai,
          blokir akun bermasalah, beri role ADMIN, atau verifikasi pembayaran manual.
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

      <form
        className="rounded-xl border border-stone-200 bg-white p-4 flex flex-wrap gap-3 items-end"
        onSubmit={(e) => {
          e.preventDefault()
          setPage(1)
          setAppliedQ(q.trim())
        }}
      >
        <div className="flex-1 min-w-[220px]">
          <label htmlFor="user-q" className="label text-xs">Cari email atau nama</label>
          <input
            id="user-q"
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="peserta@contoh.com"
          />
        </div>
        <button type="submit" className="btn btn-primary text-sm py-2.5">Cari</button>
      </form>

      {loading ? (
        <p className="text-sm text-stone-500">Memuat pengguna...</p>
      ) : users.length === 0 ? (
        <p className="rounded-xl border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">
          Tidak ada pengguna yang cocok.
        </p>
      ) : (
        <>
        <div className="xl:hidden space-y-3">
          {users.map((user) => (
            <div key={user.id} className="rounded-xl border border-stone-200 bg-white p-4 space-y-2">
              <div>
                <p className="text-sm font-medium text-stone-800 break-words">{user.name ?? '—'}</p>
                <p className="text-xs text-stone-500 break-all">{user.email}</p>
                <p className="text-xs text-stone-400">
                  {user.email_verified_at ? 'email terverifikasi' : 'email belum terverifikasi'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`badge ${user.role === 'ADMIN' ? 'badge-brand' : 'badge-stone'}`}>
                  {user.role}
                </span>
                <span className={`badge ${user.status === 'ACTIVE' ? 'badge-emerald' : 'badge-stone'}`}>
                  {user.status}
                </span>
                <span className="text-stone-500">
                  Kuota{' '}
                  {user.free_grant
                    ? `${Math.max(0, user.free_grant.granted_attempts - user.free_grant.consumed_attempts)} / ${user.free_grant.granted_attempts}`
                    : '—'}
                  {' · '}Attempt {user._count.attempts}
                </span>
              </div>
              <div className="rounded-lg bg-stone-50 px-3 py-2">
                <p className="text-xs font-medium text-stone-600 mb-1">Pembayaran</p>
                {renderPayments(user)}
              </div>
                              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                  {!user.email_verified_at && user.status !== 'BLOCKED' && (
                    <button
                      onClick={() => verifyEmail(user)}
                      disabled={busy === user.id}
                      className="font-medium text-emerald-700 hover:text-emerald-800"
                    >
                      Verifikasi email
                    </button>
                  )}
                  {user.role === 'ADMIN' ? (
                  <button
                    onClick={() => patch(user, { role: 'USER' })}
                    disabled={busy === user.id}
                    className="text-stone-600 hover:text-stone-900"
                  >
                    Cabut admin
                  </button>
                ) : (
                  <button
                    onClick={() => patch(user, { role: 'ADMIN' })}
                    disabled={busy === user.id}
                    className="font-medium text-brand-700 hover:text-brand-800"
                  >
                    Jadikan admin
                  </button>
                )}
                {user.status === 'BLOCKED' ? (
                  <button
                    onClick={() => patch(user, { status: 'ACTIVE' })}
                    disabled={busy === user.id}
                    className="font-medium text-emerald-700 hover:text-emerald-800"
                  >
                    Aktifkan
                  </button>
                ) : (
                  <button
                    onClick={() => patch(user, { status: 'BLOCKED' })}
                    disabled={busy === user.id}
                    className="text-red-600 hover:text-red-700"
                  >
                    Blokir
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="hidden xl:block rounded-xl border border-stone-200 bg-white overflow-x-auto">
          <table className="w-full text-sm min-w-[860px]">
            <thead className="text-left text-xs uppercase tracking-wide text-stone-500 bg-stone-50">
              <tr>
                <th className="px-4 py-3 font-medium">Pengguna</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Pembayaran</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-stone-100">
                  <td className="px-4 py-3">
                    <p className="text-stone-800">{user.name ?? '—'}</p>
                    <p className="text-xs text-stone-500">{user.email}</p>
                    <p className="text-xs text-stone-400">
                      {user.email_verified_at ? 'email terverifikasi' : 'email belum terverifikasi'}
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      Kuota{' '}
                      {user.free_grant
                        ? `${Math.max(0, user.free_grant.granted_attempts - user.free_grant.consumed_attempts)} / ${user.free_grant.granted_attempts}`
                        : '—'}
                      {' · '}Attempt {user._count.attempts}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${user.role === 'ADMIN' ? 'badge-brand' : 'badge-stone'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${user.status === 'ACTIVE' ? 'badge-emerald' : 'badge-stone'}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 min-w-[210px]">{renderPayments(user)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3 justify-end whitespace-nowrap">
                      {!user.email_verified_at && user.status !== 'BLOCKED' && (
                        <button
                          onClick={() => verifyEmail(user)}
                          disabled={busy === user.id}
                          className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
                        >
                          Verifikasi email
                        </button>
                      )}
                      {user.role === 'ADMIN' ? (
                        <button
                          onClick={() => patch(user, { role: 'USER' })}
                          disabled={busy === user.id}
                          className="text-xs text-stone-600 hover:text-stone-900"
                        >
                          Cabut admin
                        </button>
                      ) : (
                        <button
                          onClick={() => patch(user, { role: 'ADMIN' })}
                          disabled={busy === user.id}
                          className="text-xs font-medium text-brand-700 hover:text-brand-800"
                        >
                          Jadikan admin
                        </button>
                      )}
                      {user.status === 'BLOCKED' ? (
                        <button
                          onClick={() => patch(user, { status: 'ACTIVE' })}
                          disabled={busy === user.id}
                          className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
                        >
                          Aktifkan
                        </button>
                      ) : (
                        <button
                          onClick={() => patch(user, { status: 'BLOCKED' })}
                          disabled={busy === user.id}
                          className="text-xs text-red-600 hover:text-red-700"
                        >
                          Blokir
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <div className="flex items-center justify-between text-sm">
        <span className="text-stone-500">Halaman {page} dari {totalPages}</span>
        <div className="flex gap-2">
          <button
            className="btn btn-outline text-sm py-2"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Sebelumnya
          </button>
          <button
            className="btn btn-outline text-sm py-2"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  )
}
