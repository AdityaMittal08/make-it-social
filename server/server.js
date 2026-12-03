const env = require('./src/config/env');
const logger = require('./src/config/logger');
const app = require('./src/app');
const { startNewsWorker } = require('./src/modules/news/news.worker');

startNewsWorker();

app.listen(env.port, () => {
  logger.info(`Server is running on port ${env.port}`);
});
