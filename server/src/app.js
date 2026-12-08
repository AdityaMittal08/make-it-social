const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const pool = require('./config/db');
const logger = require('./config/logger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const postsRoutes = require('./modules/posts/posts.routes');
const usersRoutes = require('./modules/users/users.routes');
const reactionRoutes = require('./modules/reactions/reaction.routes');
const commentsRoutes = require('./modules/comments/comments.routes');
const newsRoutes = require('./modules/news/news.routes');
const followersRoutes = require('./modules/followers/followers.routes');
const feedRoutes = require('./modules/feed/feed.routes');
const notificationsRoutes = require('./modules/notifications/notifications.routes');
const searchRoutes = require('./modules/search/search.routes');

const app = express();

app.get('/health', async (req, res) => {
  try {
    await pool.query({ text: 'SELECT 1', query_timeout: 5000 });
    res.status(200).json({ status: 'ok' });
  } catch (error) {
    logger.error('Database health check failed', error.code || error.message);
    res.status(503).json({ status: 'unavailable' });
  }
});

app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);

app.use((req, res, next) => {
  const origin = req.get('origin');
  const isStateChangingMethod = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);

  if (isStateChangingMethod && origin && origin !== env.clientOrigin) {
    return res.status(403).json({ status: 'fail', message: 'Origin not allowed.' });
  }

  next();
});

if (!env.isTest) {
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: { status: 'fail', message: 'Too many requests, please try again later.' },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
    message: { status: 'fail', message: 'Too many authentication attempts, please try again later.' },
  });

  app.use('/api', apiLimiter);
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);
}

app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/reactions', reactionRoutes);
app.use('/api/comments', commentsRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/follows', followersRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/search', searchRoutes);

app.use('/api', notFoundHandler);
app.use(errorHandler);

module.exports = app;
