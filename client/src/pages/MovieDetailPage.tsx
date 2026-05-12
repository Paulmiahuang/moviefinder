import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getMovie, type TmdbMovie } from '../services/tmdb'
import { MovieMeta } from '../components/movie/MovieMeta'
import { PersonLink } from '../components/movie/PersonLink'
import { FavoriteButton } from '../components/movie/FavoriteButton'
import { Spinner } from '../components/shared/Spinner'
import { ErrorMessage } from '../components/shared/ErrorMessage'

export function MovieDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [movie, setMovie] = useState<TmdbMovie | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getMovie(parseInt(id))
      .then(setMovie)
      .catch(() => setError('加载电影信息失败'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />
  if (error) return <ErrorMessage message={error} onRetry={() => navigate(0)} />
  if (!movie) return <ErrorMessage message="电影不存在" />

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '16px' }}>
      <button
        onClick={() => navigate(-1)}
        className="secondary"
        style={{ padding: '8px 16px', marginBottom: 16, fontSize: 14 }}
      >
        ← 返回
      </button>

      {movie.poster_url && (
        <img
          src={movie.poster_url}
          alt={movie.title_cn}
          style={{ width: '100%', borderRadius: 12, marginBottom: 16 }}
        />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700 }}>{movie.title_cn}</h2>
          {movie.title_en && (
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 15 }}>{movie.title_en}</p>
          )}
        </div>
        <FavoriteButton movie={{
          id: movie.id,
          title_cn: movie.title_cn,
          title_en: movie.title_en,
          year: movie.year,
          rating: movie.rating,
          poster_url: movie.poster_url,
        }} />
      </div>

      <MovieMeta movie={movie} />

      {movie.summary && (
        <div style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>剧情简介</h3>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>{movie.summary}</p>
        </div>
      )}

      {movie.directors.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>导演</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {movie.directors.map((d) => (
              <PersonLink key={d.id} person={d} />
            ))}
          </div>
        </div>
      )}

      {movie.actors.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>主演</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {movie.actors.map((a) => (
              <PersonLink key={a.id} person={a} character={a.character_name} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
