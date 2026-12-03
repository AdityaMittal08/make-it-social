const env = require('./env');

const formatMessage = (level, message, meta) => {
  const timestamp = new Date().toISOString();
  const base = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  if (meta !== undefined && meta !== null) {
    const serialized = meta instanceof Error ? meta.stack || meta.message : JSON.stringify(meta);
    return `${base} ${serialized}`;
  }
  return base;
};

const logger = {
  info: (message, meta) => {
    if (!env.isTest) {
      console.log(formatMessage('info', message, meta));
    }
  },
  warn: (message, meta) => {
    if (!env.isTest) {
      console.warn(formatMessage('warn', message, meta));
    }
  },
  error: (message, meta) => {
    console.error(formatMessage('error', message, meta));
  },
  debug: (message, meta) => {
    if (!env.isProduction && !env.isTest) {
      console.debug(formatMessage('debug', message, meta));
    }
  },
};

module.exports = logger;
