// Helper sisi klien untuk sesi peserta dan identitas perangkat.
// Token sesi dan token perangkat diterbitkan server; klien hanya menyimpannya.

export function authHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  const token = localStorage.getItem('cpns_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function deviceHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  const device = localStorage.getItem('cpns_device')
  return device ? { 'x-device-token': device } : {}
}

export function sessionHeaders(): Record<string, string> {
  return { ...authHeaders(), ...deviceHeaders() }
}

export function storeSession(token: string, user: unknown, deviceToken?: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem('cpns_token', token)
  localStorage.setItem('cpns_user', JSON.stringify(user ?? {}))
  if (deviceToken) localStorage.setItem('cpns_device', deviceToken)
}

export function clearSession(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem('cpns_token')
  localStorage.removeItem('cpns_user')
  localStorage.removeItem('cpns_device')
}

export function getStoredUser<T>(): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem('cpns_user')
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}
