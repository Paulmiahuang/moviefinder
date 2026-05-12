import { useFavorites } from '../../hooks/useFavorites'
import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import type { MovieListItem } from '../../services/tmdb'

interface Props {
  movie: MovieListItem
}

export function FavoriteButton({ movie }: Props) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const { user } = useAuth()
  const navigate = useNavigate()
  const favorited = isFavorite(movie.id)

  function handleClick(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      navigate('/login')
      return
    }
    toggleFavorite(movie)
  }

  return (
    <button
      onClick={handleClick}
      className="secondary"
      style={{ fontSize: 24, padding: 8, minWidth: 44, minHeight: 44, lineHeight: 1, background: 'transparent' }}
      title={favorited ? '取消收藏' : '收藏'}
    >
      {favorited ? '❤️' : '🤍'}
    </button>
  )
}
