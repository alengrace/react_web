import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../../config';
import { db, toPublicUser } from '../data/db';
import authenticate from '../middleware/authenticate';
import rateLimit from '../middleware/rateLimit';
import asyncHandler from '../utils/asyncHandler';
import HttpError from '../utils/HttpError';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts. Please wait a few minutes.',
});

router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      throw new HttpError(400, 'Email and password are required');
    }

    const user = db.findUserByEmail(email);
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    // Same message for unknown email and wrong password: no account enumeration.
    if (!valid) throw new HttpError(401, 'Invalid email or password');

    const token = jwt.sign({ sub: user.id, name: user.name }, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
      issuer: config.jwt.issuer,
      algorithm: 'HS256',
    });

    res.json({ token, user: toPublicUser(user) });
  }),
);

router.get('/me', authenticate, (req, res) => {
  const user = db.findUserById(req.user.id);
  if (!user) throw new HttpError(401, 'User no longer exists');
  res.json({ user: toPublicUser(user) });
});

export default router;
