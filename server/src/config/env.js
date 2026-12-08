const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: toNumber(process.env.PORT, 3000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: toNumber(process.env.DB_PORT, 5432),
    name: process.env.DB_NAME || 'makeitsocial',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    sslCa: process.env.DB_SSL_CA || '',
  },
  jwt: {
    accessSecret: process.env.ACCESS_TOKEN_SECRET,
    refreshSecret: process.env.REFRESH_TOKEN_SECRET,
    accessExpiry: process.env.ACCESS_TOKEN_EXPIRY || '15m',
    refreshExpiry: process.env.REFRESH_TOKEN_EXPIRY || '7d',
    accessCookieMaxAgeMs: toNumber(process.env.ACCESS_TOKEN_COOKIE_MAX_AGE_MS, 15 * 60 * 1000),
    refreshCookieMaxAgeMs: toNumber(process.env.REFRESH_TOKEN_COOKIE_MAX_AGE_MS, 7 * 24 * 60 * 60 * 1000),
  },
  news: {
    currentsApiKey: process.env.CURRENTS_API_KEY || '',
  },
  cloudStorage: {
    provider: process.env.CLOUD_STORAGE_PROVIDER || 'url',
    bucket: process.env.CLOUD_STORAGE_BUCKET || '',
    baseUrl: process.env.CLOUD_STORAGE_BASE_URL || '',
  },
};

module.exports = env;
