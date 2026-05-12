import type { Movie } from '../../types'

interface Props {
  movie: Movie
}

function StarRating({ rating }: { rating: number }) {
  const stars = Math.round(rating / 2)
  return (
    <span style={{ color: '#f5a623', fontSize: 20, letterSpacing: 2 }}>
      {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
    </span>
  )
}

export function MovieMeta({ movie }: Props) {
  return (
    <div
      style={{
        background: 'var(--color-bg-secondary)',
        borderRadius: 'var(--radius)',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      {movie.rating > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 36, fontWeight: 700, color: '#f5a623' }}>
            {movie.rating.toFixed(1)}
          </span>
          <div>
            <StarRating rating={movie.rating} />
            {movie.rating_count > 0 && (
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 2 }}>
                {movie.rating_count.toLocaleString()} 人评价
              </p>
            )}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 14 }}>
        {movie.year > 0 && (
          <span style={{
            background: 'var(--color-bg)',
            padding: '4px 10px',
            borderRadius: 6,
            color: 'var(--color-text-secondary)',
          }}>
            {movie.year}
          </span>
        )}
        {movie.country && (
          <span style={{
            background: 'var(--color-bg)',
            padding: '4px 10px',
            borderRadius: 6,
            color: 'var(--color-text-secondary)',
          }}>
            {movie.country}
          </span>
        )}
        {movie.genre && (
          <span style={{
            background: 'var(--color-bg)',
            padding: '4px 10px',
            borderRadius: 6,
            color: 'var(--color-text-secondary)',
          }}>
            {movie.genre}
          </span>
        )}
        {movie.duration > 0 && (
          <span style={{
            background: 'var(--color-bg)',
            padding: '4px 10px',
            borderRadius: 6,
            color: 'var(--color-text-secondary)',
          }}>
            {movie.duration}分钟
          </span>
        )}
      </div>
    </div>
  )
}
