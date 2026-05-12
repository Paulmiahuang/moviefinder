import { useNavigate } from 'react-router-dom'
import type { Movie } from '../../types'

interface Props {
  movie: Pick<Movie, 'id' | 'title_cn' | 'title_en' | 'year' | 'rating' | 'poster_url'>
}

export function MovieCard({ movie }: Props) {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(`/movie/${movie.id}`)}
      className="tappable"
      style={{
        display: 'flex',
        gap: 12,
        padding: 12,
        background: 'var(--color-card)',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-card)',
        cursor: 'pointer',
      }}
    >
      {movie.poster_url ? (
        <img
          src={movie.poster_url}
          alt={movie.title_cn}
          style={{ width: 64, height: 88, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
        />
      ) : (
        <div
          style={{
            width: 64,
            height: 88,
            borderRadius: 6,
            background: 'var(--color-bg-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            flexShrink: 0,
          }}
        >
          🎬
        </div>
      )}

      <div style={{ flex: 1, minWidth: 0 }}>
        <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
          {movie.title_cn}
        </h4>
        {movie.title_en && (
          <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 4 }}>
            {movie.title_en}
          </p>
        )}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 13, color: 'var(--color-text-secondary)' }}>
          {movie.year > 0 && <span>{movie.year}</span>}
          {movie.rating > 0 && (
            <span style={{ color: '#f5a623', fontWeight: 600 }}>
              ★ {movie.rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
