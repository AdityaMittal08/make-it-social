const pool = require('../../config/db');
const { parsePagination } = require('../../utils/pagination');

const getPersonalizedFeed = async (userId, queryParams = {}) => {
  const { limit, offset } = parsePagination(queryParams, 10);
  const mode = queryParams.mode === 'following' ? 'following' : 'all';

  if (mode === 'following') {
    const query = `
      SELECT
        p.*,
        u.username,
        u.first_name,
        u.last_name,
        u.profile_pic_url,
        ur.reaction_type AS user_reaction
      FROM posts p
      JOIN users u ON p.owner_id = u.user_id
      LEFT JOIN reactions ur ON p.post_id = ur.post_id AND ur.user_id = $1
      WHERE p.owner_id = $1
         OR EXISTS (
           SELECT 1 FROM follows f
           WHERE f.follower_id = $1 AND f.following_id = p.owner_id
         )
      ORDER BY p.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const result = await pool.query(query, [userId, limit, offset]);
    return result.rows;
  }

  const query = `
    SELECT
      p.*,
      u.username,
      u.first_name,
      u.last_name,
      u.profile_pic_url,
      ur.reaction_type AS user_reaction
    FROM posts p
    JOIN users u ON p.owner_id = u.user_id
    LEFT JOIN reactions ur ON p.post_id = ur.post_id AND ur.user_id = $1
    ORDER BY p.created_at DESC
    LIMIT $2 OFFSET $3
  `;
  const result = await pool.query(query, [userId, limit, offset]);
  return result.rows;
};

const getRecentPosts = async (userId, queryParams = {}) => {
  const { limit } = parsePagination(queryParams, 5);

  const query = `
    SELECT
      p.post_id,
      p.content,
      p.created_at,
      p.likes_count,
      p.comments_count,
      p.shares_count,
      u.user_id AS owner_id,
      u.username,
      u.profile_pic_url
    FROM posts p
    JOIN users u ON p.owner_id = u.user_id
    ORDER BY p.created_at DESC
    LIMIT $1
  `;

  const result = await pool.query(query, [limit]);
  return result.rows;
};

const getTopPosts = async (userId, queryParams = {}) => {
  const { limit } = parsePagination(queryParams, 3);

  const query = `
    SELECT
      p.*,
      u.username,
      u.first_name,
      u.last_name,
      u.profile_pic_url,
      ur.reaction_type AS user_reaction
    FROM posts p
    JOIN users u ON p.owner_id = u.user_id
    LEFT JOIN reactions ur ON p.post_id = ur.post_id AND ur.user_id = $1
    ORDER BY
      (COALESCE(p.likes_count, 0) + COALESCE(p.comments_count, 0) * 2 + COALESCE(p.shares_count, 0) * 2 - COALESCE(p.dislike_count, 0)) DESC,
      p.created_at DESC
    LIMIT $2
  `;

  const result = await pool.query(query, [userId, limit]);
  return result.rows;
};

module.exports = {
  getPersonalizedFeed,
  getRecentPosts,
  getTopPosts,
};
