import { Router } from 'express';
import { db } from '../data/db';
import HttpError from '../utils/HttpError';

const router = Router();

// Public catalogue: safe to cache briefly at the browser/CDN.
router.use((req, res, next) => {
  res.set('Cache-Control', 'public, max-age=60');
  next();
});

router.get('/', (req, res) => {
  const { category, q } = req.query;
  res.json({ data: db.listServices({ category, q }) });
});

router.get('/:id', (req, res) => {
  const service = db.findServiceById(req.params.id);
  if (!service) throw new HttpError(404, 'Service not found');
  res.json({ data: service });
});

export default router;
