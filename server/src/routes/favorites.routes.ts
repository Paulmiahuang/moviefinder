import { Router, Response } from 'express';
import { pool } from '../db/pool.js';
import { auth, AuthRequest } from '../middleware/auth.js';

export const favoritesRouter = Router();
favoritesRouter.use(auth);

favoritesRouter.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT f.id, f.user_id, f.movie_id, f.created_at,
              m.title_cn, m.title_en, m.year, m.rating, m.poster_url, m.douban_id
       FROM favorites f
       JOIN movies m ON m.id = f.movie_id
       WHERE f.user_id = $1
       ORDER BY f.created_at DESC`,
      [req.userId]
    );
    res.json({ favorites: result.rows });
  } catch (err) {
    console.error('Get favorites error:', err);
    res.status(500).json({ error: '获取收藏列表失败' });
  }
});

favoritesRouter.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { movie_id } = req.body;
    if (!movie_id) {
      return res.status(400).json({ error: '缺少电影ID' });
    }

    const result = await pool.query(
      'INSERT INTO favorites (user_id, movie_id) VALUES ($1, $2) RETURNING *',
      [req.userId, movie_id]
    );
    res.status(201).json({ favorite: result.rows[0] });
  } catch (err: any) {
    if (err?.code === '23505') {
      return res.status(409).json({ error: '已收藏过该电影' });
    }
    console.error('Add favorite error:', err);
    res.status(500).json({ error: '收藏失败' });
  }
});

favoritesRouter.delete('/:movieId', async (req: AuthRequest, res: Response) => {
  try {
    await pool.query('DELETE FROM favorites WHERE user_id = $1 AND movie_id = $2', [
      req.userId,
      req.params.movieId,
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error('Remove favorite error:', err);
    res.status(500).json({ error: '取消收藏失败' });
  }
});
