const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const logger = require('../config/logger');

const modelsDir = path.join(__dirname, '../models');

const EXECUTION_ORDER = [
  'users.model.sql',
  'refresh_tokens.model.sql',
  'posts.model.sql',
  'follows.model.sql',
  'comment.model.sql',
  'reactions.model.sql',
  'news.model.sql',
  'notifications.model.sql',
];

async function initializeDatabase({ closePool = false } = {}) {
  try {
    logger.info('Starting database initialization...');

    const files = fs.readdirSync(modelsDir).filter((file) => file.endsWith('.sql'));

    files.sort((a, b) => {
      let indexA = EXECUTION_ORDER.indexOf(a);
      let indexB = EXECUTION_ORDER.indexOf(b);
      if (indexA === -1) indexA = 999;
      if (indexB === -1) indexB = 999;
      return indexA - indexB;
    });

    for (const file of files) {
      const filePath = path.join(modelsDir, file);
      const sqlQuery = fs.readFileSync(filePath, 'utf8');

      logger.info(`Executing ${file}...`);
      await pool.query(sqlQuery);
      logger.info(`-> ${file} executed successfully.`);
    }

    logger.info(':) Database initialization complete!');
  } catch (error) {
    logger.error(':( Error initializing database:', error);
    throw error;
  } finally {
    if (closePool) {
      await pool.end();
    }
  }
}

if (require.main === module) {
  initializeDatabase({ closePool: true }).catch(() => {
    process.exitCode = 1;
  });
}

module.exports = { initializeDatabase, EXECUTION_ORDER };
