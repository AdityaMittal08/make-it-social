const { Pool } = require('pg');
const env = require('./env');
const logger = require('./logger');

const ssl = env.isProduction
  ? env.db.sslCa
    ? { ca: env.db.sslCa }
    : { rejectUnauthorized: false }
  : false;

const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.password,
  ssl,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle client', err);
});

module.exports = pool;
