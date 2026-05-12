import { Router, Response, Request } from 'express';
import { pool } from '../db/pool.js';
import { getPersonMovies } from '../services/tmdb.js';
import type { PersonWithWorks } from '../types/index.js';

export const personRouter = Router();

personRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const personResult = await pool.query('SELECT * FROM persons WHERE id = $1', [id]);
    if (personResult.rows.length === 0) {
      return res.status(404).json({ error: '人物不存在' });
    }

    const person = personResult.rows[0];

    // Get existing works from DB
    const worksResult = await pool.query(
      `SELECT m.id as movie_id, m.title_cn, m.title_en, m.year, m.rating, m.poster_url,
              mp.role, mp.character_name
       FROM movie_persons mp
       JOIN movies m ON m.id = mp.movie_id
       WHERE mp.person_id = $1
       ORDER BY m.year DESC`,
      [id]
    );

    let works = worksResult.rows;

    // If few works found, try TMDB for more
    if (works.length <= 1 && person.douban_id) {
      try {
        const tmdbId = parseInt(person.douban_id);
        if (!isNaN(tmdbId)) {
          const tmdbWorks = await getPersonMovies(tmdbId);
          works = tmdbWorks.works;
        }
      } catch {
        // Use what we have in DB
      }
    }

    const result: PersonWithWorks = { ...person, works };
    res.json({ person: result });
  } catch (err) {
    console.error('Get person error:', err);
    res.status(500).json({ error: '获取人物信息失败' });
  }
});
