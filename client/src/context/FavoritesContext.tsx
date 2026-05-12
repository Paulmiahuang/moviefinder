import { createContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import api from '../api/client'
import { useAuth } from '../hooks/useAuth'
import type { Movie } from '../types'

interface FavoritesState {
  favorites: Movie[]
  favoriteIds: Set<number>
  isLoading: boolean
  isFavorite: (id: number) => boolean
  toggleFavorite: (movieId: number) => Promise<void>
  fetchFavorites: () => Promise<void>
}

export const FavoritesContext = createContext<FavoritesState>({
  favorites: [],
  favoriteIds: new Set(),
  isLoading: false,
  isFavorite: () => false,
  toggleFavorite: async () => {},
  fetchFavorites: async () => {},
})

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<Movie[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { token } = useAuth()

  const favoriteIds = new Set(favorites.map((f) => f.id))
  const isFavorite = useCallback((id: number) => favoriteIds.has(id), [favorites])

  const fetchFavorites = useCallback(async () => {
    if (!token) return
    setIsLoading(true)
    try {
      const res = await api.get('/favorites')
      const items = res.data.favorites || []
      setFavorites(items.map((f: any) => f.movie || { ...f }))
    } catch {
      // silent
    } finally {
      setIsLoading(false)
    }
  }, [token])

  const toggleFavorite = useCallback(async (movieId: number) => {
    try {
      if (favoriteIds.has(movieId)) {
        await api.delete(`/favorites/${movieId}`)
        setFavorites((prev) => prev.filter((f) => f.id !== movieId))
      } else {
        await api.post('/favorites', { movie_id: movieId })
        await fetchFavorites()
      }
    } catch {
      // silent, UI shows current state
    }
  }, [favoriteIds, fetchFavorites])

  useEffect(() => {
    if (token) fetchFavorites()
  }, [token])

  return (
    <FavoritesContext.Provider value={{ favorites, favoriteIds, isLoading, isFavorite, toggleFavorite, fetchFavorites }}>
      {children}
    </FavoritesContext.Provider>
  )
}
