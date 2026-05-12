export interface User {
  id: number;
  email: string;
  created_at: string;
}

export interface Movie {
  id: number;
  douban_id: string;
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
  douban_id: string;
  name_cn: string;
  name_en: string | null;
  avatar_url: string | null;
  role: 'director' | 'actor';
}

export interface Actor extends Person {
  role: 'actor';
  character_name: string | null;
}

export interface PersonWithWorks extends Person {
  works: Work[];
}

export interface Work {
  movie_id: number;
  title_cn: string;
  title_en: string | null;
  year: number;
  rating: number;
  poster_url: string | null;
  role: string;
  character_name: string | null;
}

export interface SearchHistoryEntry {
  id: number;
  query: string;
  mode: 'text' | 'image' | 'link';
  movie: Movie | null;
  movie_id?: number;
  created_at: string;
}

export interface Favorite {
  id: number;
  user_id: number;
  movie_id: number;
  movie: Movie;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface SearchParams {
  mode: 'text' | 'image' | 'link';
  query?: string;
  image?: File;
  url?: string;
}

export interface SearchResponse {
  movie: Movie;
}
