import axios from 'axios';
import { HttpsProxyAgent } from 'https-proxy-agent';
import { config } from '../config.js';

const BASE = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p';

function key() {
  return `api_key=${config.tmdbApiKey}`;
}

function axiosOptions() {
  const opts: Record<string, any> = {};
  if (config.httpProxy) {
    opts.httpsAgent = new HttpsProxyAgent(config.httpProxy);
  }
  return opts;
}

export interface TmdbSearchResult {
  id: number;
  title_cn: string;
  title_en: string | null;
  year: number | null;
}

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
  directors: { id: number; name_cn: string; name_en: string | null; avatar_url: string | null }[];
  actors: { id: number; name_cn: string; name_en: string | null; avatar_url: string | null; character_name: string | null }[];
}

export interface TmdbPersonWorks {
  works: {
    movie_id: number;
    title_cn: string;
    title_en: string | null;
    year: number;
    rating: number | null;
    poster_url: string | null;
    role: string;
    character_name: string | null;
  }[];
}

function imgUrl(path: string | null | undefined, size = 'w500'): string | null {
  if (!path) return null;
  return `${IMG_BASE}/${size}${path}`;
}

export async function searchMovies(query: string): Promise<TmdbSearchResult[]> {
  const res = await axios.get(
    `${BASE}/search/movie?${key()}&query=${encodeURIComponent(query)}&language=zh-CN`,
    axiosOptions()
  );
  return (res.data.results || []).slice(0, 5).map((m: any) => ({
    id: m.id,
    title_cn: m.title || '',
    title_en: m.original_title !== m.title ? m.original_title : null,
    year: m.release_date ? new Date(m.release_date).getFullYear() : null,
  }));
}

export async function getMovieDetail(tmdbId: number): Promise<TmdbMovie> {
  const res = await axios.get(
    `${BASE}/movie/${tmdbId}?${key()}&language=zh-CN&append_to_response=credits`,
    axiosOptions()
  );
  const m = res.data;

  const directors = (m.credits?.crew || [])
    .filter((c: any) => c.job === 'Director')
    .map((c: any) => ({
      id: c.id,
      name_cn: c.name,
      name_en: c.original_name !== c.name ? c.original_name : null,
      avatar_url: imgUrl(c.profile_path, 'w185'),
    }));

  const actors = (m.credits?.cast || []).slice(0, 10).map((c: any) => ({
    id: c.id,
    name_cn: c.name,
    name_en: c.original_name !== c.name ? c.original_name : null,
    avatar_url: imgUrl(c.profile_path, 'w185'),
    character_name: c.character || null,
  }));

  const countries = (m.production_countries || []).map((c: any) => c.name).join(' / ');
  const genres = (m.genres || []).map((g: any) => g.name).join(' / ');

  return {
    id: m.id,
    title_cn: m.title || '',
    title_en: m.original_title !== m.title ? m.original_title : null,
    year: m.release_date ? new Date(m.release_date).getFullYear() : 0,
    rating: m.vote_average || 0,
    rating_count: m.vote_count || 0,
    country: countries,
    genre: genres,
    duration: m.runtime || 0,
    summary: m.overview || '',
    poster_url: imgUrl(m.poster_path, 'w500') || '',
    directors,
    actors,
  };
}

export async function getPersonMovies(personId: number): Promise<TmdbPersonWorks> {
  const res = await axios.get(
    `${BASE}/person/${personId}/movie_credits?${key()}&language=zh-CN`,
    axiosOptions()
  );
  const cast = (res.data.cast || []).map((c: any) => ({
    movie_id: c.id,
    title_cn: c.title || '',
    title_en: c.original_title !== c.title ? c.original_title : null,
    year: c.release_date ? new Date(c.release_date).getFullYear() : 0,
    rating: c.vote_average || null,
    poster_url: imgUrl(c.poster_path, 'w185'),
    role: 'actor',
    character_name: c.character || null,
  }));
  const crew = (res.data.crew || []).map((c: any) => ({
    movie_id: c.id,
    title_cn: c.title || '',
    title_en: c.original_title !== c.title ? c.original_title : null,
    year: c.release_date ? new Date(c.release_date).getFullYear() : 0,
    rating: c.vote_average || null,
    poster_url: imgUrl(c.poster_path, 'w185'),
    role: 'director',
    character_name: null as string | null,
  }));

  const seen = new Set<number>();
  const works: TmdbPersonWorks['works'] = [];
  for (const w of [...crew, ...cast]) {
    if (!seen.has(w.movie_id)) {
      seen.add(w.movie_id);
      works.push(w);
    }
  }

  return { works: works.slice(0, 20) };
}
