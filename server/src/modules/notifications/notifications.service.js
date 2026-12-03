const pool = require('../../config/db');
const AppError = require('../../utils/AppError');
const { parsePagination } = require('../../utils/pagination');

const createNotification = async (
  db,
  { recipientId, actorId, type, postId = null, commentId = null }
) => {
  if (!recipientId || !actorId || Number(recipientId) === Number(actorId)) {
    return null;
  }

  const executor = db || pool;
  const result = await executor.query(
    `INSERT INTO notifications (recipient_id, actor_id, type, post_id, comment_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [recipientId, actorId, type, postId, commentId]
  );

  return result.rows[0];
};

const getUserNotifications = async (userId, queryParams = {}) => {
  const { limit, offset } = parsePagination(queryParams, 10);

  const notificationsQuery = `
    SELECT
      n.notification_id,
      n.type,
      n.post_id,
      n.comment_id,
      n.is_read,
      n.created_at,
      u.user_id AS actor_id,
      u.username AS actor_username,
      u.first_name AS actor_first_name,
      u.last_name AS actor_last_name,
      u.profile_pic_url AS actor_profile_pic_url,
      p.content AS post_content
    FROM notifications n
    JOIN users u ON n.actor_id = u.user_id
    LEFT JOIN posts p ON n.post_id = p.post_id
    WHERE n.recipient_id = $1
    ORDER BY n.created_at DESC
    LIMIT $2 OFFSET $3
  `;

  const unreadCountQuery = `
    SELECT COUNT(*)::int AS unread_count
    FROM notifications
    WHERE recipient_id = $1 AND is_read = FALSE
  `;

  const [notificationsResult, unreadResult] = await Promise.all([
    pool.query(notificationsQuery, [userId, limit, offset]),
    pool.query(unreadCountQuery, [userId]),
  ]);

  return {
    notifications: notificationsResult.rows,
    unreadCount: unreadResult.rows[0]?.unread_count || 0,
  };
};

const markAsRead = async (userId, notificationId = null) => {
  if (notificationId) {
    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE notification_id = $1 AND recipient_id = $2
       RETURNING *`,
      [notificationId, userId]
    );

    if (result.rows.length === 0) {
      throw new AppError('Notification not found', 404);
    }

    return { updatedCount: 1, notification: result.rows[0] };
  }

  const result = await pool.query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE recipient_id = $1 AND is_read = FALSE`,
    [userId]
  );

  return { updatedCount: result.rowCount || 0 };
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
};
