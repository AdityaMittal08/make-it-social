const AppError = require('../utils/AppError');
const env = require('../config/env');
const logger = require('../config/logger');

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
};

const normalizeError = (err) => {
  if (err instanceof AppError) {
    return err;
  }

  // PostgreSQL error codes
  if (err.code === '23505') {
    return new AppError('Resource already exists', 409);
  }
  if (err.code === '23503') {
    return new AppError('Referenced resource does not exist', 404);
  }
  if (err.code === '22P02') {
    return new AppError('Invalid identifier or input format', 400);
  }

  return new AppError(
    env.isProduction ? 'Internal server error' : err.message || 'Internal server error',
    err.statusCode || 500
  );
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const normalized = normalizeError(err);

  if (normalized.statusCode >= 500) {
    logger.error('Unhandled server error', err);
  }

  const response = {
    status: normalized.status,
    message: normalized.message,
  };

  if (Array.isArray(normalized.error) && normalized.error.length > 0) {
    response.errors = normalized.error;
  }

  res.status(normalized.statusCode).json(response);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
