import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import api from '../api/client'
import type { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthState>({
  user: null,
  token: null,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('moviefinder_token')
    if (saved) {
      api.get('/auth/me')
        .then((res) => {
          setUser(res.data.user)
          setToken(saved)
        })
        .catch(() => localStorage.removeItem('moviefinder_token'))
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password })
    const { token: t, user: u } = res.data
    localStorage.setItem('moviefinder_token', t)
    setToken(t)
    setUser(u)
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    const res = await api.post('/auth/register', { email, password })
    const { token: t, user: u } = res.data
    localStorage.setItem('moviefinder_token', t)
    setToken(t)
    setUser(u)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('moviefinder_token')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
