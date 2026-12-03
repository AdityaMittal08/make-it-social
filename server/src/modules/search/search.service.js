const pool = require('../../config/db');
const { parsePagination } = require('../../utils/pagination');

const searchAll = async (userId, rawQuery, queryParams = {}) => {
  const term = typeof rawQuery === 'string' ? rawQuery.trim() : '';
  const type = ['users', 'posts', 'news'].includes(queryParams.type)
    ? queryParams.type
    : 'all';

  if (!term) {
    return { users: [], posts: [], news: [] };
  }

  const { limit, offset } = parsePagination(queryParams, 10);
  const pattern = `%${term}%`;

  const shouldSearchUsers = type === 'all' || type === 'users';
  const shouldSearchPosts = type === 'all' || type === 'posts';
  const shouldSearchNews = type === 'all' || type === 'news';

  const [usersRes, postsRes, newsRes] = await Promise.all([
    shouldSearchUsers
      ? pool.query(
          `SELECT user_id, username, first_name, last_name, bio, profile_pic_url, followers_count, followings_count
           FROM users
           WHERE username ILIKE $1
              OR first_name ILIKE $1
              OR last_name ILIKE $1
              OR bio ILIKE $1
           ORDER BY followers_count DESC, created_at DESC
           LIMIT $2 OFFSET $3`,
          [pattern, limit, offset]
        )
      : Promise.resolve({ rows: [] }),
    shouldSearchPosts
      ? pool.query(
          `SELECT
             p.*,
             u.username,
             u.first_name,
             u.last_name,
             u.profile_pic_url,
             ur.reaction_type AS user_reaction
           FROM posts p
           JOIN users u ON p.owner_id = u.user_id
           LEFT JOIN reactions ur ON p.post_id = ur.post_id AND ur.user_id = $4
           WHERE p.content ILIKE $1 OR u.username ILIKE $1
           ORDER BY p.created_at DESC
           LIMIT $2 OFFSET $3`,
          [pattern, limit, offset, userId]
        )
      : Promise.resolve({ rows: [] }),
    shouldSearchNews
      ? pool.query(
          `SELECT *
           FROM news_articles
           WHERE title ILIKE $1 OR description ILIKE $1
           ORDER BY published_at DESC
           LIMIT $2 OFFSET $3`,
          [pattern, limit, offset]
        )
      : Promise.resolve({ rows: [] }),
  ]);

  return {
    users: usersRes.rows,
    posts: postsRes.rows,
    news: newsRes.rows,
  };
};

module.exports = {
  searchAll,
};
