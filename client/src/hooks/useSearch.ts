import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchMovies, recognizeImage } from '../services/tmdb'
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
      let movieName: string | null = null
      let displayQuery = ''

      if (params.mode === 'text' && params.query) {
        movieName = params.query.trim()
        displayQuery = params.query
      } else if (params.mode === 'image' && params.file) {
        displayQuery = '图片搜索'
        movieName = await recognizeImage(params.file)
        if (movieName === '无法识别' || !movieName) {
          setError('未能识别图片中的电影，请尝试文字搜索')
          setLoading(false)
          return
        }
      } else if (params.mode === 'link' && params.url) {
        displayQuery = params.url
        // Fetch the page and extract title
        try {
          const res = await fetch(`/api/parse-link?url=${encodeURIComponent(params.url)}`)
          const data = await res.json()
          movieName = data.title || null
        } catch {
          setError('无法解析链接，请尝试文字搜索')
          setLoading(false)
          return
        }
      }

      if (!movieName) {
        setError('请输入电影名称')
        setLoading(false)
        return
      }

      const results = await searchMovies(movieName)
      if (results.length === 0) {
        setError(`未找到 "${movieName}" 的相关电影`)
        setLoading(false)
        return
      }

      addEntry({ query: displayQuery, mode: params.mode, movie_id: results[0].id, movie_title: results[0].title_cn })
      navigate(`/movie/${results[0].id}`)
    } catch {
      setError('搜索失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return { search, loading, error, clearError: () => setError(null) }
}
