import jwt from 'jsonwebtoken';
import config from '../../config';
import HttpError from '../utils/HttpError';

/** Verifies `Authorization: Bearer <jwt>` and exposes the user as req.user. */
export default function authenticate(req, res, next) {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Authentication required'));
  }

  try {
    const payload = jwt.verify(token, config.jwt.secret, {
      issuer: config.jwt.issuer,
      algorithms: ['HS256'],
    });
    req.user = { id: payload.sub, name: payload.name };
    return next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Session expired' : 'Invalid token';
    return next(new HttpError(401, message));
  }
}
