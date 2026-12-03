const pool = require('../../config/db');
const axios = require('axios');
const format = require('pg-format');
const env = require('../../config/env');
const logger = require('../../config/logger');
const { parsePagination } = require('../../utils/pagination');

const fetchPaginatedNews = async (limit = 5, cursor = null, searchQuery = '') => {
  const { limit: safeLimit } = parsePagination({ limit }, 5);
  const trimmedSearch = typeof searchQuery === 'string' ? searchQuery.trim() : '';
  const conditions = [];
  const queryParams = [];

  if (cursor) {
    queryParams.push(cursor);
    conditions.push(`published_at < $${queryParams.length}`);
  }

  if (trimmedSearch) {
    queryParams.push(`%${trimmedSearch}%`);
    const searchParam = `$${queryParams.length}`;
    conditions.push(`(title ILIKE ${searchParam} OR description ILIKE ${searchParam})`);
  }

  queryParams.push(safeLimit);
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `
    SELECT * FROM news_articles
    ${whereClause}
    ORDER BY published_at DESC NULLS LAST, id DESC
    LIMIT $${queryParams.length}
  `;

  const result = await pool.query(query, queryParams);
  return result.rows;
};

const syncNewsFromAPI = async () => {
  if (!env.news.currentsApiKey) {
    logger.warn('CURRENTS_API_KEY is not configured; skipping news sync.');
    return;
  }

  const CURRENTS_API_URL = 'https://api.currentsapi.services/v1/latest-news';

  const apiResponse = await axios.get(CURRENTS_API_URL, {
    params: { page_size: 30 },
    headers: { Authorization: env.news.currentsApiKey },
  });

  const articles = apiResponse.data?.news || [];
  if (articles.length === 0) {
    return;
  }

  const formattedValues = articles.map((a) => [
    a.id || null,
    a.title || 'No Title',
    a.description || '',
    a.url || '',
    a.image || null,
    a.published || new Date().toISOString(),
  ]);

  const newsInsertQuery = format(
    `INSERT INTO news_articles (article_id, title, description, url, image_url, published_at)
     VALUES %L
     ON CONFLICT (article_id) DO NOTHING`,
    formattedValues
  );

  await pool.query(newsInsertQuery);
  logger.info('Worker: Successfully synced articles to database.');
};

const cleanupOldNews = async () => {
  const cleanupQuery = `DELETE FROM news_articles WHERE published_at < NOW() - INTERVAL '24 hours'`;
  await pool.query(cleanupQuery);
};

module.exports = {
  fetchPaginatedNews,
  syncNewsFromAPI,
  cleanupOldNews,
};
