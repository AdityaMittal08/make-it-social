const pool = require('../../config/db');
const AppError = require('../../utils/AppError');

const resolveUserIdByUsername = async (username) => {
  const userRes = await pool.query('SELECT user_id FROM users WHERE username = $1', [username]);
  if (userRes.rows.length === 0) {
    throw new AppError('User not found', 404);
  }
  return userRes.rows[0].user_id;
};

const createPost = async (userId, content) => {
  if (!content || typeof content !== 'string') {
    throw new AppError('Post content must be a valid string', 400);
  }

  const sanitizedContent = content.trim();

  if (sanitizedContent.length === 0) {
    throw new AppError('Post content cannot be empty', 400);
  }

  if (sanitizedContent.length > 2000) {
    throw new AppError('Post content exceeds the maximum limit of 2000 characters', 400);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const query = `
      INSERT INTO posts (content, owner_id)
      VALUES ($1, $2)
      RETURNING post_id, content, owner_id, likes_count, dislike_count, comments_count, shares_count, created_at
    `;

    const result = await client.query(query, [sanitizedContent, userId]);

    await client.query(
      'UPDATE users SET posts_count = posts_count + 1 WHERE user_id = $1',
      [userId]
    );

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const deletePost = async (postId, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const postResult = await client.query('SELECT owner_id FROM posts WHERE post_id = $1', [postId]);

    if (postResult.rows.length === 0) {
      throw new AppError('Post does not exist!', 404);
    }

    const ownerId = postResult.rows[0].owner_id;

    if (ownerId !== userId) {
      throw new AppError('You can only delete your own posts', 403);
    }

    await client.query('DELETE FROM posts WHERE post_id = $1', [postId]);

    await client.query(
      'UPDATE users SET posts_count = GREATEST(posts_count - 1, 0) WHERE user_id = $1',
      [userId]
    );

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const getPostById = async (postId, userId) => {
  const query = `
    SELECT
      p.*,
      u.username,
      u.profile_pic_url,
      ur.reaction_type AS user_reaction
    FROM posts p
    JOIN users u ON p.owner_id = u.user_id
    LEFT JOIN reactions ur ON p.post_id = ur.post_id AND ur.user_id = $2
    WHERE p.post_id = $1
  `;

  const postResult = await pool.query(query, [postId, userId]);

  if (postResult.rows.length === 0) {
    throw new AppError('Post does not exist!', 404);
  }

  return postResult.rows[0];
};

const getAllPostsFeed = async (userId) => {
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
  `;
  const postResult = await pool.query(query, [userId]);

  return postResult.rows;
};

const getAllPostsUser = async (targetUserId, viewerId = targetUserId) => {
  const query = `
    SELECT
      p.*,
      u.username,
      u.profile_pic_url,
      ur.reaction_type AS user_reaction
    FROM posts p
    JOIN users u ON p.owner_id = u.user_id
    LEFT JOIN reactions ur ON p.post_id = ur.post_id AND ur.user_id = $2
    WHERE p.owner_id = $1
    ORDER BY p.created_at DESC
  `;

  const postResult = await pool.query(query, [targetUserId, viewerId]);
  return postResult.rows;
};

const getInteractedPostsUser = async (targetUserId, reactionType, viewerId = targetUserId) => {
  const query = `
    SELECT
      p.*,
      u.username,
      u.profile_pic_url,
      vr.reaction_type AS user_reaction
    FROM posts p
    JOIN reactions r ON p.post_id = r.post_id
    JOIN users u ON p.owner_id = u.user_id
    LEFT JOIN reactions vr ON p.post_id = vr.post_id AND vr.user_id = $3
    WHERE r.user_id = $1 AND r.reaction_type = $2
    ORDER BY r.created_at DESC
  `;

  const result = await pool.query(query, [targetUserId, reactionType, viewerId]);
  return result.rows;
};

const getAllPostsByUsername = async (username, viewerId) => {
  const targetUserId = await resolveUserIdByUsername(username);
  return getAllPostsUser(targetUserId, viewerId);
};

const getInteractedPostsByUsername = async (username, reactionType, viewerId) => {
  const targetUserId = await resolveUserIdByUsername(username);
  return getInteractedPostsUser(targetUserId, reactionType, viewerId);
};

const sharePost = async (postId) => {
  const result = await pool.query(
    `UPDATE posts
     SET shares_count = COALESCE(shares_count, 0) + 1
     WHERE post_id = $1
     RETURNING post_id, shares_count`,
    [postId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Post does not exist!', 404);
  }

  return result.rows[0];
};

module.exports = {
  createPost,
  deletePost,
  getAllPostsFeed,
  getAllPostsUser,
  getInteractedPostsUser,
  getAllPostsByUsername,
  getInteractedPostsByUsername,
  getPostById,
  sharePost,
};
