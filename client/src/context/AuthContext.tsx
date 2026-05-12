import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react'

export interface User {
  id: string
  email: string
  created_at: string
}

interface AuthState {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthState>({
  user: null,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
})

function getUsers(): Record<string, { password: string; id: string; created_at: string }> {
  try {
    return JSON.parse(localStorage.getItem('moviefinder_users') || '{}')
  } catch { return {} }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('moviefinder_current_user')
    if (saved) {
      try { setUser(JSON.parse(saved)) } catch { localStorage.removeItem('moviefinder_current_user') }
    }
    setIsLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const users = getUsers()
    const u = users[email]
    if (!u || u.password !== password) {
      throw new Error('邮箱或密码错误')
    }
    const userData: User = { id: u.id, email, created_at: u.created_at }
    localStorage.setItem('moviefinder_current_user', JSON.stringify(userData))
    setUser(userData)
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    const users = getUsers()
    if (users[email]) {
      throw new Error('该邮箱已注册')
    }
    const newUser = {
      password,
      id: Date.now().toString(36),
      created_at: new Date().toISOString(),
    }
    users[email] = newUser
    localStorage.setItem('moviefinder_users', JSON.stringify(users))
    const userData: User = { id: newUser.id, email, created_at: newUser.created_at }
    localStorage.setItem('moviefinder_current_user', JSON.stringify(userData))
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('moviefinder_current_user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
