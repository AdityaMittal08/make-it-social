const env = require('./src/config/env');
const logger = require('./src/config/logger');
const pool = require('./src/config/db');
const app = require('./src/app');
const { startNewsWorker } = require('./src/modules/news/news.worker');

const startServer = async () => {
  try {
    await pool.query({ text: 'SELECT 1', query_timeout: 5000 });
    logger.info('Connected to PostgreSQL');
    startNewsWorker();

    app.listen(env.port, () => {
      logger.info(`Server is running on port ${env.port}`);
    });
  } catch (error) {
    logger.error('Unable to start server because PostgreSQL is unavailable', error);
    await pool.end();
    process.exitCode = 1;
  }
};

startServer();
