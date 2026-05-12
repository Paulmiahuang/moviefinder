import { createContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import api from '../api/client'
import { useAuth } from '../hooks/useAuth'
import type { SearchHistoryEntry } from '../types'

interface HistoryState {
  history: SearchHistoryEntry[]
  isLoading: boolean
  addEntry: (entry: { query: string; mode: string; movie_id?: number }) => void
  fetchHistory: () => Promise<void>
}

export const HistoryContext = createContext<HistoryState>({
  history: [],
  isLoading: false,
  addEntry: () => {},
  fetchHistory: async () => {},
})

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<SearchHistoryEntry[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { token } = useAuth()

  const fetchHistory = useCallback(async () => {
    if (!token) return
    setIsLoading(true)
    try {
      const res = await api.get('/history')
      setHistory(res.data.history || [])
    } catch {
      // silent
    } finally {
      setIsLoading(false)
    }
  }, [token])

  const addEntry = useCallback((entry: { query: string; mode: string; movie_id?: number }) => {
    if (!token) return
    const newEntry: SearchHistoryEntry = {
      id: Date.now(),
      query: entry.query,
      mode: entry.mode as SearchHistoryEntry['mode'],
      movie: null,
      created_at: new Date().toISOString(),
    }
    setHistory((prev) => [newEntry, ...prev].slice(0, 50))
  }, [token])

  useEffect(() => {
    if (token) fetchHistory()
  }, [token])

  return (
    <HistoryContext.Provider value={{ history, isLoading, addEntry, fetchHistory }}>
      {children}
    </HistoryContext.Provider>
  )
}
