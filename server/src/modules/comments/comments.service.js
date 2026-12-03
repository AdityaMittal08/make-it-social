const pool = require('../../config/db');
const AppError = require('../../utils/AppError');
const { createNotification } = require('../notifications/notifications.service');

const createComment = async (postId, userId, content) => {
  if (!content || typeof content !== 'string') {
    throw new AppError('Comment content must be a valid string', 400);
  }

  const sanitizedContent = content.trim();

  if (sanitizedContent.length === 0) {
    throw new AppError('Comment content cannot be empty', 400);
  }

  if (sanitizedContent.length > 500) {
    throw new AppError('Comment content exceeds the maximum limit of 500 characters', 400);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const postResult = await client.query(
      'SELECT post_id, owner_id FROM posts WHERE post_id = $1',
      [postId]
    );

    if (postResult.rows.length === 0) {
      throw new AppError('Post does not exist!', 404);
    }

    const postOwnerId = postResult.rows[0].owner_id;

    const query = `
      WITH inserted AS (
        INSERT INTO comments (post_id, commented_by, content)
        VALUES ($1, $2, $3)
        RETURNING *
      )
      SELECT i.*, u.username, u.profile_pic_url
      FROM inserted i
      JOIN users u ON i.commented_by = u.user_id
    `;

    const result = await client.query(query, [postId, userId, sanitizedContent]);
    const createdComment = result.rows[0];

    await client.query(
      'UPDATE posts SET comments_count = comments_count + 1 WHERE post_id = $1',
      [postId]
    );

    await createNotification(client, {
      recipientId: postOwnerId,
      actorId: userId,
      type: 'comment',
      postId,
      commentId: createdComment.comment_id,
    });

    await client.query('COMMIT');
    return createdComment;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const deleteComment = async (commentId, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const commentResult = await client.query(
      'SELECT commented_by, post_id FROM comments WHERE comment_id = $1',
      [commentId]
    );

    if (commentResult.rows.length === 0) {
      throw new AppError('Comment does not exist!', 404);
    }

    const ownerId = commentResult.rows[0].commented_by;
    const postId = commentResult.rows[0].post_id;

    if (ownerId !== userId) {
      throw new AppError('You can only delete your own comments', 403);
    }

    await client.query('DELETE FROM comments WHERE comment_id = $1', [commentId]);

    await client.query(
      'UPDATE posts SET comments_count = GREATEST(comments_count - 1, 0) WHERE post_id = $1',
      [postId]
    );

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const getAllCommentsPost = async (postId) => {
  const query = `
    SELECT c.*, u.username, u.profile_pic_url
    FROM comments c
    JOIN users u ON c.commented_by = u.user_id
    WHERE c.post_id = $1
    ORDER BY c.created_at DESC
  `;
  const commentResult = await pool.query(query, [postId]);

  return commentResult.rows;
};

const getAllCommentsUser = async (userId) => {
  const query = `
    SELECT c.*, u.username, u.profile_pic_url
    FROM comments c
    JOIN users u ON c.commented_by = u.user_id
    WHERE c.commented_by = $1
    ORDER BY c.created_at DESC
  `;
  const commentResult = await pool.query(query, [userId]);

  return commentResult.rows;
};

const getAllCommentsByUsername = async (username) => {
  const userRes = await pool.query('SELECT user_id FROM users WHERE username = $1', [username]);
  if (userRes.rows.length === 0) {
    throw new AppError('User not found', 404);
  }
  return getAllCommentsUser(userRes.rows[0].user_id);
};

module.exports = {
  createComment,
  deleteComment,
  getAllCommentsPost,
  getAllCommentsUser,
  getAllCommentsByUsername,
};
