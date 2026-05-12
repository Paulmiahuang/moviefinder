const TMDB_KEY = '46467a21bc13a166535ee00018905457';
const BASE = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p';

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

function img(path: string | null, size = 'w500') {
  return path ? `${IMG}/${size}${path}` : '';
}

export async function searchMovies(query: string): Promise<MovieListItem[]> {
  const res = await fetch(`${BASE}/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(query)}&language=zh-CN`);
  const data = await res.json();
  return (data.results || []).slice(0, 5).map((m: any) => ({
    id: m.id,
    title_cn: m.title || '',
    title_en: m.original_title !== m.title ? m.original_title : null,
    year: m.release_date ? new Date(m.release_date).getFullYear() : 0,
    rating: m.vote_average || 0,
    poster_url: img(m.poster_path, 'w342'),
  }));
}

export async function getMovie(id: number): Promise<TmdbMovie> {
  const res = await fetch(`${BASE}/movie/${id}?api_key=${TMDB_KEY}&language=zh-CN&append_to_response=credits`);
  const m = await res.json();

  const directors = (m.credits?.crew || [])
    .filter((c: any) => c.job === 'Director')
    .map((c: any) => ({
      id: c.id,
      name_cn: c.name,
      name_en: c.original_name !== c.name ? c.original_name : null,
      avatar_url: img(c.profile_path, 'w185'),
      role: 'director' as const,
    }));

  const actors = (m.credits?.cast || []).slice(0, 10).map((c: any) => ({
    id: c.id,
    name_cn: c.name,
    name_en: c.original_name !== c.name ? c.original_name : null,
    avatar_url: img(c.profile_path, 'w185'),
    role: 'actor' as const,
    character_name: c.character || null,
  }));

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
    poster_url: img(m.poster_path, 'w500'),
    directors,
    actors,
  };
}

export async function getPersonMovies(personId: number) {
  const res = await fetch(`${BASE}/person/${personId}/movie_credits?api_key=${TMDB_KEY}&language=zh-CN`);
  const data = await res.json();

  const all = [
    ...(data.crew || []).map((c: any) => ({
      movie_id: c.id,
      title_cn: c.title || '',
      title_en: c.original_title !== c.title ? c.original_title : null,
      year: c.release_date ? new Date(c.release_date).getFullYear() : 0,
      rating: c.vote_average || 0,
      poster_url: img(c.poster_path, 'w185'),
      role: c.job || 'crew',
      character_name: null as string | null,
    })),
    ...(data.cast || []).map((c: any) => ({
      movie_id: c.id,
      title_cn: c.title || '',
      title_en: c.original_title !== c.title ? c.original_title : null,
      year: c.release_date ? new Date(c.release_date).getFullYear() : 0,
      rating: c.vote_average || 0,
      poster_url: img(c.poster_path, 'w185'),
      role: 'actor',
      character_name: c.character || null,
    })),
  ];

  const seen = new Set<number>();
  return all.filter((w) => {
    if (seen.has(w.movie_id)) return false;
    seen.add(w.movie_id);
    return true;
  }).slice(0, 20);
}

export async function recognizeImage(file: File): Promise<string> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const img = await new Promise<HTMLImageElement>((resolve) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.src = URL.createObjectURL(file);
  });

  let { width, height } = img;
  const max = 1024;
  if (width > max || height > max) {
    const ratio = Math.min(max / width, max / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }
  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), 'image/jpeg', 0.85));
  const reader = new FileReader();
  const base64 = await new Promise<string>((resolve) => {
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(blob);
  });

  const OPENAI_KEY = localStorage.getItem('moviefinder_openai_key') || '';
  if (!OPENAI_KEY) return '无法识别';

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_KEY}` },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: '这张图片是电影海报、截图或剧照。请只返回电影的中文名称，不要其他文字。无法识别则返回"无法识别"。' },
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64}` } },
        ],
      }],
      max_tokens: 50,
    }),
  });

  const json = await res.json();
  return json.choices?.[0]?.message?.content?.trim() || '无法识别';
}
