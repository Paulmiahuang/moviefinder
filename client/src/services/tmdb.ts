// All API calls go through Vercel serverless proxy routes
// TMDB calls → /api/tmdb (avoids GFW block)
// Image recognition → /api/vision (DeepSeek, keeps API key secure)
// Link parsing → /api/parse-link

export interface TmdbMovie {
  id: number;
  title_cn: string;
  title_en: string | null;
  year: number;
  rating: number;
  rating_count: number;
  country: string;
  genre: string;
  duration: number;
  summary: string;
  poster_url: string;
  directors: Person[];
  actors: Actor[];
}

export interface Person {
  id: number;
  name_cn: string;
  name_en: string | null;
  avatar_url: string | null;
  role: 'director' | 'actor';
}

export interface Actor extends Person {
  role: 'actor';
  character_name: string | null;
}

export interface MovieListItem {
  id: number;
  title_cn: string;
  title_en: string | null;
  year: number;
  rating: number;
  poster_url: string;
}

async function tmdbGet(path: string, extraParams: Record<string, string> = {}) {
  const params = new URLSearchParams({ path, ...extraParams })
  const res = await fetch(`/api/tmdb?${params.toString()}`)
  if (!res.ok) throw new Error('TMDB request failed')
  return res.json()
}

export async function searchMovies(query: string): Promise<MovieListItem[]> {
  const data = await tmdbGet('/search/movie', { query })
  const IMG = 'https://image.tmdb.org/t/p'
  return (data.results || []).slice(0, 5).map((m: any) => ({
    id: m.id,
    title_cn: m.title || '',
    title_en: m.original_title !== m.title ? m.original_title : null,
    year: m.release_date ? new Date(m.release_date).getFullYear() : 0,
    rating: m.vote_average || 0,
    poster_url: m.poster_path ? `${IMG}/w342${m.poster_path}` : '',
  }))
}

export async function getMovie(id: number): Promise<TmdbMovie> {
  const data = await tmdbGet(`/movie/${id}`, { append_to_response: 'credits' })
  const m = data
  const IMG = 'https://image.tmdb.org/t/p'

  const directors = (m.credits?.crew || [])
    .filter((c: any) => c.job === 'Director')
    .map((c: any) => ({
      id: c.id, name_cn: c.name,
      name_en: c.original_name !== c.name ? c.original_name : null,
      avatar_url: c.profile_path ? `${IMG}/w185${c.profile_path}` : null,
      role: 'director' as const,
    }))

  const actors = (m.credits?.cast || []).slice(0, 10).map((c: any) => ({
    id: c.id, name_cn: c.name,
    name_en: c.original_name !== c.name ? c.original_name : null,
    avatar_url: c.profile_path ? `${IMG}/w185${c.profile_path}` : null,
    role: 'actor' as const,
    character_name: c.character || null,
  }))

  return {
    id: m.id,
    title_cn: m.title || '',
    title_en: m.original_title !== m.title ? m.original_title : null,
    year: m.release_date ? new Date(m.release_date).getFullYear() : 0,
    rating: m.vote_average || 0,
    rating_count: m.vote_count || 0,
    country: (m.production_countries || []).map((c: any) => c.name).join(' / '),
    genre: (m.genres || []).map((g: any) => g.name).join(' / '),
    duration: m.runtime || 0,
    summary: m.overview || '',
    poster_url: m.poster_path ? `${IMG}/w500${m.poster_path}` : '',
    directors, actors,
  }
}

export async function getPersonMovies(personId: number) {
  const data = await tmdbGet(`/person/${personId}/movie_credits`)
  const IMG = 'https://image.tmdb.org/t/p'

  const all = [
    ...(data.crew || []).map((c: any) => ({
      movie_id: c.id, title_cn: c.title || '',
      title_en: c.original_title !== c.title ? c.original_title : null,
      year: c.release_date ? new Date(c.release_date).getFullYear() : 0,
      rating: c.vote_average || 0,
      poster_url: c.poster_path ? `${IMG}/w185${c.poster_path}` : null,
      role: c.job || 'crew', character_name: null as string | null,
    })),
    ...(data.cast || []).map((c: any) => ({
      movie_id: c.id, title_cn: c.title || '',
      title_en: c.original_title !== c.title ? c.original_title : null,
      year: c.release_date ? new Date(c.release_date).getFullYear() : 0,
      rating: c.vote_average || 0,
      poster_url: c.poster_path ? `${IMG}/w185${c.poster_path}` : null,
      role: 'actor', character_name: c.character || null,
    })),
  ]

  const seen = new Set<number>()
  return all.filter((w) => {
    if (seen.has(w.movie_id)) return false
    seen.add(w.movie_id)
    return true
  }).slice(0, 20)
}

export async function recognizeImage(file: File): Promise<string> {
  // Resize image to reduce payload
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const img = await new Promise<HTMLImageElement>((resolve) => {
    const i = new Image()
    i.onload = () => resolve(i)
    i.src = URL.createObjectURL(file)
  })

  let { width, height } = img
  const max = 1024
  if (width > max || height > max) {
    const ratio = Math.min(max / width, max / height)
    width = Math.round(width * ratio)
    height = Math.round(height * ratio)
  }
  canvas.width = width
  canvas.height = height
  ctx.drawImage(img, 0, 0, width, height)

  const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), 'image/jpeg', 0.8))
  const reader = new FileReader()
  const base64 = await new Promise<string>((resolve) => {
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.readAsDataURL(blob)
  })

  // Call DeepSeek Vision through Vercel proxy
  const res = await fetch('/api/vision', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64 }),
  })

  if (!res.ok) return '无法识别'
  const data = await res.json()
  return data.title || '无法识别'
}

export async function parseLinkTitle(url: string): Promise<string | null> {
  const res = await fetch(`/api/parse-link?url=${encodeURIComponent(url)}`)
  if (!res.ok) return null
  const data = await res.json()
  return data.title || null
}
