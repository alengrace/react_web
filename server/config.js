const isProd = process.env.NODE_ENV === 'production';
const DEV_SECRET = 'dev-only-insecure-secret-change-me';

const config = {
  isProd,
  port: Number(process.env.PORT) || 3000,
  jwt: {
    secret: process.env.JWT_SECRET || DEV_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    issuer: 'on-demand-services',
  },
};

if (isProd && config.jwt.secret === DEV_SECRET) {
  throw new Error('JWT_SECRET must be set in production (see .env.example).');
}

export default config;
