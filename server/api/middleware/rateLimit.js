import HttpError from '../utils/HttpError';

/**
 * Fixed-window, in-memory rate limiter. Fine for a single instance; use a
 * shared store (e.g. Redis) when running several server processes.
 */
export default function rateLimit({ windowMs, max, message = 'Too many requests, try again later' }) {
  const hits = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    const entry = hits.get(key);

    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      return next(new HttpError(429, message));
    }
    return next();
  };
}
