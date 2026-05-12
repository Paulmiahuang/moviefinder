import { useEffect } from 'react'
import { useFavorites } from '../hooks/useFavorites'
import { MovieCard } from '../components/movie/MovieCard'
import { Spinner } from '../components/shared/Spinner'
import { EmptyState } from '../components/shared/EmptyState'

export function FavoritesPage() {
  const { favorites, isLoading, fetchFavorites } = useFavorites()

  useEffect(() => {
    fetchFavorites()
  }, [])

  if (isLoading) return <Spinner />

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '16px' }}>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>我的收藏</h2>
      {favorites.length === 0 ? (
        <EmptyState message="还没有收藏电影" hint="搜索电影后点击爱心即可收藏" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {favorites.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  )
}
