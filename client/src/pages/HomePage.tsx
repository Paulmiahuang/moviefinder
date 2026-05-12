import { useState } from 'react'
import { useSearch } from '../hooks/useSearch'
import { TextSearch } from '../components/search/TextSearch'
import { ImageSearch } from '../components/search/ImageSearch'
import { LinkSearch } from '../components/search/LinkSearch'
import { ErrorMessage } from '../components/shared/ErrorMessage'
import { Spinner } from '../components/shared/Spinner'

type SearchMode = 'text' | 'image' | 'link'

export function HomePage() {
  const [mode, setMode] = useState<SearchMode>('text')
  const { search, loading, error, clearError } = useSearch()

  const tabs: { key: SearchMode; label: string }[] = [
    { key: 'text', label: '文字' },
    { key: 'image', label: '图片' },
    { key: 'link', label: '链接' },
  ]

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, textAlign: 'center', marginBottom: 24 }}>
        电影雷达
      </h1>

      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--color-bg-secondary)', borderRadius: 10, padding: 4 }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => { setMode(t.key); clearError() }}
            style={{
              flex: 1,
              background: mode === t.key ? 'var(--color-accent)' : 'transparent',
              color: mode === t.key ? '#fff' : 'var(--color-text-secondary)',
              padding: '10px 0',
              borderRadius: 8,
              fontWeight: 500,
              fontSize: 15,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {mode === 'text' && <TextSearch onSearch={(q) => search({ mode: 'text', query: q })} />}
      {mode === 'image' && <ImageSearch onSearch={(f) => search({ mode: 'image', file: f })} />}
      {mode === 'link' && <LinkSearch onSearch={(url) => search({ mode: 'link', url })} />}

      {loading && <Spinner />}
      {error && <ErrorMessage message={error} onRetry={clearError} />}
    </div>
  )
}
