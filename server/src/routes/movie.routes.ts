import { Router, Response, Request } from 'express';
import { pool } from '../db/pool.js';
import type { Movie } from '../types/index.js';

export const movieRouter = Router();

movieRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const movieResult = await pool.query('SELECT * FROM movies WHERE id = $1', [id]);
    if (movieResult.rows.length === 0) {
      return res.status(404).json({ error: '电影不存在' });
    }

    const movie = movieResult.rows[0];
    const directors = await pool.query(
      `SELECT p.*, mp.role, mp.character_name FROM movie_persons mp
       JOIN persons p ON p.id = mp.person_id
       WHERE mp.movie_id = $1 AND mp.role = 'director'`,
      [id]
    );
    const actors = await pool.query(
      `SELECT p.*, mp.role, mp.character_name FROM movie_persons mp
       JOIN persons p ON p.id = mp.person_id
       WHERE mp.movie_id = $1 AND mp.role = 'actor'`,
      [id]
    );

    const result: Movie = {
      ...movie,
      directors: directors.rows,
      actors: actors.rows,
    };

    res.json({ movie: result });
  } catch (err) {
    console.error('Get movie error:', err);
    res.status(500).json({ error: '获取电影信息失败' });
  }
});
