import HttpError from '../utils/HttpError';

export function apiNotFound(req, res, next) {
  next(new HttpError(404, `No API route for ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);

  // Never leak internals (stack traces, SQL, etc.) to clients.
  const message = status >= 500 ? 'Internal server error' : err.message;

  if (req.originalUrl.startsWith('/api')) {
    res.status(status).json({ error: message, details: err.details });
  } else {
    res.status(status).type('text/plain').send(message);
  }
}
