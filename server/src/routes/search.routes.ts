import { Router, Response, Request } from 'express';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';
import { config } from '../config.js';
import { searchMovies, getMovieDetail } from '../services/tmdb.js';
import { recognizeMovieFromImage } from '../services/ai.js';
import { extractMovieName } from '../services/linkParser.js';
import type { Movie, SearchResponse } from '../types/index.js';

export const searchRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

async function cacheMovie(data: Awaited<ReturnType<typeof getMovieDetail>>): Promise<number> {
  const tmdbId = String(data.id);
  const existing = await pool.query('SELECT id FROM movies WHERE douban_id = $1', [tmdbId]);
  let movieId: number;

  if (existing.rows.length > 0) {
    movieId = existing.rows[0].id;
    await pool.query(
      `UPDATE movies SET title_cn=$1, title_en=$2, year=$3, rating=$4, rating_count=$5,
       country=$6, genre=$7, duration=$8, summary=$9, poster_url=$10, scraped_at=datetime('now')
       WHERE id=$11`,
      [data.title_cn, data.title_en, data.year, data.rating, data.rating_count,
       data.country, data.genre, data.duration, data.summary, data.poster_url, movieId]
    );
  } else {
    const result = await pool.query(
      `INSERT INTO movies (douban_id, title_cn, title_en, year, rating, rating_count, country, genre, duration, summary, poster_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
      [tmdbId, data.title_cn, data.title_en, data.year, data.rating,
       data.rating_count, data.country, data.genre, data.duration, data.summary, data.poster_url]
    );
    movieId = result.rows[0].id;
  }

  // Cache persons
  for (const dir of data.directors) {
    const personId = await cachePerson(String(dir.id), dir.name_cn, dir.name_en, dir.avatar_url, 'director');
    await pool.query(
      `INSERT INTO movie_persons (movie_id, person_id, role) VALUES ($1,$2,'director')
       ON CONFLICT (movie_id, person_id, role) DO NOTHING`,
      [movieId, personId]
    );
  }
  for (const act of data.actors) {
    const personId = await cachePerson(String(act.id), act.name_cn, act.name_en, act.avatar_url, 'actor');
    await pool.query(
      `INSERT INTO movie_persons (movie_id, person_id, role, character_name) VALUES ($1,$2,'actor',$3)
       ON CONFLICT (movie_id, person_id, role) DO UPDATE SET character_name = EXCLUDED.character_name`,
      [movieId, personId, act.character_name]
    );
  }

  return movieId;
}

async function cachePerson(
  extId: string, nameCn: string, nameEn: string | null,
  avatarUrl: string | null, role: string
): Promise<number> {
  const existing = await pool.query('SELECT id FROM persons WHERE douban_id = $1', [extId]);
  if (existing.rows.length > 0) {
    await pool.query(
      'UPDATE persons SET name_cn=$1, name_en=$2, avatar_url=$3, role=$4, scraped_at=datetime(\'now\') WHERE douban_id=$5',
      [nameCn, nameEn, avatarUrl, role, extId]
    );
    return existing.rows[0].id;
  }
  const result = await pool.query(
    'INSERT INTO persons (douban_id, name_cn, name_en, avatar_url, role) VALUES ($1,$2,$3,$4,$5) RETURNING id',
    [extId, nameCn, nameEn, avatarUrl, role]
  );
  return result.rows[0].id;
}

function getUser(req: Request): number | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  try {
    const payload = jwt.verify(header.split(' ')[1], config.jwtSecret) as { userId: number };
    return payload.userId;
  } catch {
    return undefined;
  }
}

async function getMovieById(movieId: number): Promise<Movie> {
  const movie = await pool.query('SELECT * FROM movies WHERE id = $1', [movieId]);
  const directors = await pool.query(
    `SELECT p.*, mp.role, mp.character_name FROM movie_persons mp
     JOIN persons p ON p.id = mp.person_id WHERE mp.movie_id = $1 AND mp.role = 'director'`,
    [movieId]
  );
  const actors = await pool.query(
    `SELECT p.*, mp.role, mp.character_name FROM movie_persons mp
     JOIN persons p ON p.id = mp.person_id WHERE mp.movie_id = $1 AND mp.role = 'actor'`,
    [movieId]
  );
  return { ...movie.rows[0], directors: directors.rows, actors: actors.rows };
}

searchRouter.post('/', upload.single('image'), async (req: Request, res: Response) => {
  try {
    const mode = req.body.mode || 'text';
    let movieName: string | null = null;

    if (mode === 'text') {
      movieName = req.body.query?.trim();
      if (!movieName) {
        return res.status(400).json({ error: '请输入电影名称' });
      }
    } else if (mode === 'image') {
      if (!req.file) {
        return res.status(400).json({ error: '请上传图片' });
      }
      const base64 = req.file.buffer.toString('base64');
      movieName = await recognizeMovieFromImage(base64);
      if (movieName === '无法识别' || !movieName) {
        return res.status(422).json({ error: '未能识别图片中的电影，请尝试文字搜索' });
      }
    } else if (mode === 'link') {
      const url = req.body.url?.trim();
      if (!url) {
        return res.status(400).json({ error: '请输入视频链接' });
      }
      movieName = await extractMovieName(url);
      if (!movieName) {
        return res.status(422).json({ error: '无法从链接中识别电影名称，请尝试文字搜索' });
      }
    } else {
      return res.status(400).json({ error: '不支持的搜索模式' });
    }

    // Search TMDB
    const results = await searchMovies(movieName);
    if (results.length === 0) {
      return res.status(404).json({ error: `未找到 "${movieName}" 的相关电影` });
    }

    // Get full detail
    const detail = await getMovieDetail(results[0].id);
    const movieId = await cacheMovie(detail);

    // Save to history if authenticated
    const userId = getUser(req);
    if (userId) {
      await pool.query(
        'INSERT INTO search_history (user_id, query, mode, movie_id) VALUES ($1, $2, $3, $4)',
        [userId, movieName, mode, movieId]
      );
    }

    const movie = await getMovieById(movieId);
    res.json({ movie } satisfies SearchResponse);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: '搜索失败，请稍后重试' });
  }
});
