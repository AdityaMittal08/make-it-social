const { Pool } = require('pg');
const env = require('./env');
const logger = require('./logger');

const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.password,
});

if (!env.isTest) {
  pool.connect((err, client, release) => {
    if (err) {
      logger.error('DB connection error', err);
      return;
    }
    logger.info('Connected to PostgreSQL');
    release();
  });
}

pool.on('error', (err) => {
  logger.error('Unexpected error on idle client', err);
});

module.exports = pool;
