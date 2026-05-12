import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getPersonMovies, type Person } from '../services/tmdb'
import { MovieCard } from '../components/movie/MovieCard'
import { Spinner } from '../components/shared/Spinner'
import { ErrorMessage } from '../components/shared/ErrorMessage'

interface Work {
  movie_id: number
  title_cn: string
  title_en: string | null
  year: number
  rating: number
  poster_url: string | null
  role: string
  character_name: string | null
}

export function PersonPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [works, setWorks] = useState<Work[]>([])
  const [person, setPerson] = useState<Person | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    // Try to get person info from works
    getPersonMovies(parseInt(id))
      .then((w) => {
        setWorks(w)
        // Infer person info from first work
        if (w.length > 0) {
          const role = w[0].role === 'actor' ? 'actor' as const : 'director' as const
          setPerson({
            id: parseInt(id),
            name_cn: w[0].title_cn.split(' ')[0] || '',
            name_en: null,
            avatar_url: null,
            role,
          })
        }
      })
      .catch(() => setError('加载人物信息失败'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />
  if (error) return <ErrorMessage message={error} onRetry={() => navigate(0)} />

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '16px' }}>
      <button
        onClick={() => navigate(-1)}
        className="secondary"
        style={{ padding: '8px 16px', marginBottom: 16, fontSize: 14 }}
      >
        ← 返回
      </button>

      <div style={{ marginBottom: 24 }}>
        {person?.avatar_url && (
          <img src={person.avatar_url} alt="" style={{ width: 80, height: 80, borderRadius: 40, marginBottom: 12 }} />
        )}
        <h2 style={{ fontSize: 24, fontWeight: 700 }}>{person?.name_cn || '人物'}</h2>
        <p style={{ color: 'var(--color-accent)', fontSize: 14, marginTop: 4 }}>
          {person?.role === 'director' ? '导演' : '演员'}
        </p>
      </div>

      <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 12 }}>
        {person?.role === 'director' ? '导演作品' : '参演作品'}
      </h3>

      {works.length === 0 ? (
        <p style={{ color: 'var(--color-text-secondary)' }}>暂无作品信息</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {works.map((w, i) => (
            <MovieCard
              key={`${w.movie_id}-${i}`}
              movie={{
                id: w.movie_id,
                title_cn: w.title_cn,
                title_en: w.title_en,
                year: w.year,
                rating: w.rating,
                poster_url: w.poster_url || '',
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
