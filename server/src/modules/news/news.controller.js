const newsService = require('./news.service');
const asyncHandler = require('../../utils/asyncHandler');
const { parsePagination } = require('../../utils/pagination');

const getLatestNews = asyncHandler(async (req, res) => {
  const { limit } = parsePagination({ limit: req.query.limit }, 5);
  const cursor = req.query.cursor || null;
  const searchQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';

  const news = await newsService.fetchPaginatedNews(limit, cursor, searchQuery);

  let nextCursor = null;
  const lastArticle = news[news.length - 1];

  if (news.length === limit && lastArticle?.published_at) {
    nextCursor = lastArticle.published_at;
  }

  res.status(200).json({
    status: 'success',
    results: news.length,
    data: news,
    nextCursor,
  });
});

module.exports = {
  getLatestNews
};