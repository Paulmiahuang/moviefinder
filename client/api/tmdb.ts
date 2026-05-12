import type { VercelRequest, VercelResponse } from '@vercel/node'

const TMDB_KEY = process.env.TMDB_API_KEY || ''
const BASE = 'https://api.themoviedb.org/3'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = req.query.path as string
  if (!path) return res.status(400).json({ error: 'Missing path' })

  const params = new URLSearchParams()
  params.set('api_key', TMDB_KEY)
  params.set('language', 'zh-CN')

  // Forward additional query params
  for (const [k, v] of Object.entries(req.query)) {
    if (k !== 'path' && typeof v === 'string') params.set(k, v)
  }

  const url = `${BASE}${path}?${params.toString()}`

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) })
    const data = await response.json()
    res.status(response.status).json(data)
  } catch {
    res.status(502).json({ error: 'TMDB 请求失败' })
  }
}
