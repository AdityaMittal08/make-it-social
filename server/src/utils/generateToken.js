const jwt = require('jsonwebtoken');
const AppError = require('./AppError');
const env = require('../config/env');

const ACCESS_TOKEN_SECRET = env.jwt.accessSecret;
const REFRESH_TOKEN_SECRET = env.jwt.refreshSecret;

const ACCESS_TOKEN_EXPIRY = env.jwt.accessExpiry;
const REFRESH_TOKEN_EXPIRY = env.jwt.refreshExpiry;
const ACCESS_TOKEN_COOKIE_MAX_AGE_MS = env.jwt.accessCookieMaxAgeMs;
const REFRESH_TOKEN_COOKIE_MAX_AGE_MS = env.jwt.refreshCookieMaxAgeMs;

if (!ACCESS_TOKEN_SECRET || !REFRESH_TOKEN_SECRET) {
  throw new Error(
    'Missing JWT secrets. Set ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET in .env'
  );
}

const buildPayload = (user) => ({
  sub: user.id,
  username: user.username,
  role: user.role,
});

const generateAccessToken = (user) => {
  const payload = buildPayload(user);

  return jwt.sign(payload, ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY,
    issuer: 'makeitsocial',
    audience: 'makeitsocial-client',
  });
};

const generateRefreshToken = (user) => {
  const payload = buildPayload(user);

  return jwt.sign(payload, REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRY,
    issuer: 'makeitsocial',
    audience: 'makeitsocial-client',
  });
};

const verifyToken = (token, type = 'access') => {
  const secret = type === 'refresh' ? REFRESH_TOKEN_SECRET : ACCESS_TOKEN_SECRET;

  try {
    const decoded = jwt.verify(token, secret, {
      issuer: 'makeitsocial',
      audience: 'makeitsocial-client',
    });

    return decoded;
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Token has expired. Please log in again.', 401);
    }

    if (err.name === 'JsonWebTokenError') {
      throw new AppError('Invalid token. Please login again', 401);
    }

    throw new AppError('Token verification failed.', 401);
  }
};

const refreshTokenCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'strict',
  maxAge: REFRESH_TOKEN_COOKIE_MAX_AGE_MS,
});

const accessTokenCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'strict',
  maxAge: ACCESS_TOKEN_COOKIE_MAX_AGE_MS,
});

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  refreshTokenCookieOptions,
  accessTokenCookieOptions,
};
