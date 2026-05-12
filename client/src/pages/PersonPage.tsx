import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/client'
import { MovieCard } from '../components/movie/MovieCard'
import { Spinner } from '../components/shared/Spinner'
import { ErrorMessage } from '../components/shared/ErrorMessage'
import type { PersonWithWorks } from '../types'

export function PersonPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [person, setPerson] = useState<PersonWithWorks | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    api.get(`/persons/${id}`)
      .then((res) => setPerson(res.data.person))
      .catch(() => setError('加载人物信息失败'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />
  if (error) return <ErrorMessage message={error} onRetry={() => navigate(0)} />
  if (!person) return <ErrorMessage message="人物不存在" />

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
        {person.avatar_url && (
          <img
            src={person.avatar_url}
            alt={person.name_cn}
            style={{ width: 80, height: 80, borderRadius: 40, marginBottom: 12 }}
          />
        )}
        <h2 style={{ fontSize: 24, fontWeight: 700 }}>{person.name_cn}</h2>
        {person.name_en && (
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 15 }}>{person.name_en}</p>
        )}
        <p style={{ color: 'var(--color-accent)', fontSize: 14, marginTop: 4 }}>
          {person.role === 'director' ? '导演' : '演员'}
        </p>
      </div>

      <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 12 }}>
        {person.role === 'director' ? '导演作品' : '参演作品'}
      </h3>

      {person.works.length === 0 ? (
        <p style={{ color: 'var(--color-text-secondary)' }}>暂无作品信息</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {person.works.map((work, i) => (
            <MovieCard
              key={work.movie_id || i}
              movie={{
                id: work.movie_id,
                douban_id: '',
                title_cn: work.title_cn,
                title_en: work.title_en,
                year: work.year,
                rating: work.rating ?? 0,
                rating_count: 0,
                country: '',
                genre: '',
                duration: 0,
                summary: '',
                poster_url: work.poster_url || '',
                directors: [],
                actors: [],
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
