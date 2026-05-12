import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { useHistory } from './useHistory'

export function useSearch() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const { addEntry } = useHistory()

  async function search(params: { mode: 'text' | 'image' | 'link'; query?: string; file?: File; url?: string }) {
    setLoading(true)
    setError(null)

    try {
      let res
      if (params.mode === 'image' && params.file) {
        const form = new FormData()
        form.append('mode', 'image')
        form.append('image', params.file)
        res = await api.post('/search', form)
      } else {
        res = await api.post('/search', {
          mode: params.mode,
          query: params.query,
          url: params.url,
        })
      }

      const movie = res.data.movie
      const displayQuery = params.query || params.url || '图片搜索'
      addEntry({ query: displayQuery, mode: params.mode, movie_id: movie.id })

      navigate(`/movie/${movie.id}`)
    } catch (err: any) {
      const message = err.response?.data?.error || '搜索失败，请稍后重试'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return { search, loading, error, clearError: () => setError(null) }
}
