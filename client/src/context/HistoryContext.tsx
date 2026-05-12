import { createContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'

export interface HistoryItem {
  id: string
  query: string
  mode: 'text' | 'image' | 'link'
  movie_id?: number
  movie_title?: string
  created_at: string
}

interface HistoryState {
  history: HistoryItem[]
  isLoading: boolean
  addEntry: (entry: Omit<HistoryItem, 'id' | 'created_at'>) => void
}

export const HistoryContext = createContext<HistoryState>({
  history: [],
  isLoading: false,
  addEntry: () => {},
})

function loadHistory(userId: string): HistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(`moviefinder_hist_${userId}`) || '[]')
  } catch { return [] }
}

function saveHistory(userId: string, items: HistoryItem[]) {
  localStorage.setItem(`moviefinder_hist_${userId}`, JSON.stringify(items.slice(0, 50)))
}

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const { user } = useAuth()

  const addEntry = useCallback((entry: Omit<HistoryItem, 'id' | 'created_at'>) => {
    if (!user) return
    const item: HistoryItem = { ...entry, id: Date.now().toString(36), created_at: new Date().toISOString() }
    setHistory((prev) => {
      const next = [item, ...prev]
      saveHistory(user.id, next)
      return next
    })
  }, [user])

  useEffect(() => {
    if (user) {
      setHistory(loadHistory(user.id))
    } else {
      setHistory([])
    }
  }, [user])

  return (
    <HistoryContext.Provider value={{ history, isLoading: false, addEntry }}>
      {children}
    </HistoryContext.Provider>
  )
}
