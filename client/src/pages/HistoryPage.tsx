import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useHistory } from '../hooks/useHistory'
import { Spinner } from '../components/shared/Spinner'
import { EmptyState } from '../components/shared/EmptyState'

export function HistoryPage() {
  const { history, isLoading, fetchHistory } = useHistory()
  const navigate = useNavigate()

  useEffect(() => {
    fetchHistory()
  }, [])

  if (isLoading) return <Spinner />

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '16px' }}>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>搜索历史</h2>
      {history.length === 0 ? (
        <EmptyState message="还没有搜索记录" hint="搜索电影后记录会自动出现在这里" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {history.map((item) => (
            <div
              key={item.id}
              onClick={() => item.movie_id && navigate(`/movie/${item.movie_id}`)}
              className="tappable"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 0',
                borderBottom: '1px solid var(--color-separator)',
                cursor: item.movie_id ? 'pointer' : 'default',
              }}
            >
              <div>
                <p style={{ fontSize: 16, fontWeight: 500 }}>{item.query}</p>
                <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 2 }}>
                  {item.mode === 'text' ? '文字搜索' : item.mode === 'image' ? '图片搜索' : '链接搜索'}
                  {' · '}{new Date(item.created_at).toLocaleDateString('zh-CN')}
                </p>
              </div>
              {item.movie_id && (
                <span style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>
                  {item.movie?.title_cn || ''}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
