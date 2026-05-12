import { createContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'
import type { MovieListItem } from '../services/tmdb'

export interface FavoriteItem extends MovieListItem {
  added_at: string
}

interface FavoritesState {
  favorites: FavoriteItem[]
  favoriteIds: Set<number>
  isLoading: boolean
  isFavorite: (id: number) => boolean
  toggleFavorite: (movie: MovieListItem) => void
}

export const FavoritesContext = createContext<FavoritesState>({
  favorites: [],
  favoriteIds: new Set(),
  isLoading: false,
  isFavorite: () => false,
  toggleFavorite: () => {},
})

function loadFavorites(userId: string): FavoriteItem[] {
  try {
    return JSON.parse(localStorage.getItem(`moviefinder_fav_${userId}`) || '[]')
  } catch { return [] }
}

function saveFavorites(userId: string, favs: FavoriteItem[]) {
  localStorage.setItem(`moviefinder_fav_${userId}`, JSON.stringify(favs))
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const { user } = useAuth()

  const favoriteIds = new Set(favorites.map((f) => f.id))
  const isFavorite = useCallback((id: number) => favoriteIds.has(id), [favorites])

  const toggleFavorite = useCallback((movie: MovieListItem) => {
    if (!user) return
    setFavorites((prev) => {
      let next: FavoriteItem[]
      if (prev.some((f) => f.id === movie.id)) {
        next = prev.filter((f) => f.id !== movie.id)
      } else {
        next = [{ ...movie, added_at: new Date().toISOString() }, ...prev]
      }
      saveFavorites(user.id, next)
      return next
    })
  }, [user])

  useEffect(() => {
    if (user) {
      setFavorites(loadFavorites(user.id))
    } else {
      setFavorites([])
    }
  }, [user])

  return (
    <FavoritesContext.Provider value={{ favorites, favoriteIds, isLoading: false, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  )
}
