import { useState, type FormEvent } from 'react'

interface Props {
  onSearch: (url: string) => void
}

export function LinkSearch({ onSearch }: Props) {
  const [url, setUrl] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = url.trim()
    if (trimmed) {
      onSearch(trimmed)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <input
        type="url"
        placeholder="粘贴视频链接（抖音、B站、YouTube...）"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <button type="submit">解析链接</button>
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', textAlign: 'center' }}>
        支持抖音、B站、YouTube 等主流视频平台
      </p>
    </form>
  )
}
