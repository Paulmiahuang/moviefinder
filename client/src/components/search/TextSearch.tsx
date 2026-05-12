import { useState, type FormEvent } from 'react'

interface Props {
  onSearch: (query: string) => void
}

export function TextSearch({ onSearch }: Props) {
  const [query, setQuery] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (query.trim()) {
      onSearch(query.trim())
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
      <input
        type="text"
        placeholder="输入电影名称..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus
      />
      <button type="submit" style={{ flexShrink: 0 }}>搜索</button>
    </form>
  )
}
