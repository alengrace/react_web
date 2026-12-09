import path from 'path';
import express from 'express';
import config from './config';
import apiRouter from './api';
import securityHeaders from './api/middleware/securityHeaders';
import { errorHandler } from './api/middleware/errorHandler';
import renderPage from './ssr/renderPage';
import { configureHttpClient } from '../src/shared/api/httpClient';

// During SSR the shared API modules call this same server over HTTP,
// so the data-loading code is identical on server and client.
configureHttpClient({ baseURL: `http://127.0.0.1:${config.port}` });

const app = express();
app.disable('x-powered-by');
app.use(securityHeaders);
app.use(express.json({ limit: '10kb' }));

app.use(
  '/static',
  express.static(path.resolve(__dirname, '../public'), {
    maxAge: config.isProd ? '30d' : 0,
    index: false,
  }),
);
app.get('/favicon.ico', (req, res) => res.status(204).end());

app.use('/api', apiRouter);
app.get('*', renderPage);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`On-Demand Services running at http://localhost:${config.port} (${config.isProd ? 'production' : 'development'})`);
});
