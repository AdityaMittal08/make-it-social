const cron = require('node-cron');
const newsService = require('./news.service');
const logger = require('../../config/logger');

const startNewsWorker = () => {
  return cron.schedule('0 * * * *', async () => {
    logger.info('[WORKER] Starting scheduled news sync...');
    try {
      await newsService.syncNewsFromAPI();
      await newsService.cleanupOldNews();
      logger.info('[WORKER] News sync completed successfully.');
    } catch (error) {
      logger.error('[WORKER] Sync failed:', error.message);
    }
  });
};

module.exports = { startNewsWorker };
