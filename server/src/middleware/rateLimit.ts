import { Request, Response, NextFunction } from 'express';

const requests = new Map<string, number[]>();

export function rateLimit(maxRequests: number = 20, windowMs: number = 60000) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const windowStart = now - windowMs;

    const timestamps = (requests.get(key) || []).filter((t) => t > windowStart);
    if (timestamps.length >= maxRequests) {
      return res.status(429).json({ error: '请求太频繁，请稍后再试' });
    }

    timestamps.push(now);
    requests.set(key, timestamps);
    next();
  };
}
