import { Router, Response } from 'express';
import { pool } from '../db/pool.js';
import { auth, AuthRequest } from '../middleware/auth.js';

export const historyRouter = Router();
historyRouter.use(auth);

historyRouter.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT h.id, h.query, h.mode, h.created_at,
              m.id as movie_id, m.title_cn, m.title_en, m.year, m.rating, m.poster_url, m.douban_id
       FROM search_history h
       LEFT JOIN movies m ON m.id = h.movie_id
       WHERE h.user_id = $1
       ORDER BY h.created_at DESC
       LIMIT 50`,
      [req.userId]
    );
    res.json({ history: result.rows });
  } catch (err) {
    console.error('Get history error:', err);
    res.status(500).json({ error: '获取搜索历史失败' });
  }
});
