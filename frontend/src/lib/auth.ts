import { create } from 'zustand'

export type Role = 'STUDENT' | 'TEACHER'

export interface AuthUser {
  id: number
  name: string
  email: string
  role: Role
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  expiresAt: number | null
  setAuth: (a: { token: string; user: AuthUser; expiresInSeconds: number }) => void
  clear: () => void
}

interface SessionSnapshot {
  user: AuthUser | null
  token: string | null
  expiresAt: number | null
}

function readSession(): SessionSnapshot {
  try {
    const token = sessionStorage.getItem('token')
    const userStr = sessionStorage.getItem('user')
    const expStr = sessionStorage.getItem('expiresAt')
    if (!token || !userStr || !expStr) {
      return { user: null, token: null, expiresAt: null }
    }
    const expiresAt = Number(expStr)
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
      sessionStorage.removeItem('expiresAt')
      return { user: null, token: null, expiresAt: null }
    }
    const user = JSON.parse(userStr) as AuthUser
    if (!user || (user.role !== 'STUDENT' && user.role !== 'TEACHER')) {
      return { user: null, token: null, expiresAt: null }
    }
    return { user, token, expiresAt }
  } catch {
    return { user: null, token: null, expiresAt: null }
  }
}

const initialSession = readSession()

export const useAuth = create<AuthState>((set) => ({
  user: initialSession.user,
  token: initialSession.token,
  expiresAt: initialSession.expiresAt,
  setAuth: ({ token, user, expiresInSeconds }) => {
    sessionStorage.setItem('token', token)
    sessionStorage.setItem('user', JSON.stringify(user))
    sessionStorage.setItem('expiresAt', String(Date.now() + expiresInSeconds * 1000))
    set({ user, token, expiresAt: Date.now() + expiresInSeconds * 1000 })
  },
  clear: () => {
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    sessionStorage.removeItem('expiresAt')
    set({ user: null, token: null, expiresAt: null })
  }
}))

/** Khôi phục session từ sessionStorage khi reload trang. */
export function bootstrapAuth() {
  useAuth.setState(readSession())
}
