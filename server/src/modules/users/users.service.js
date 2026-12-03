const pool = require('../../config/db');
const AppError = require('../../utils/AppError');
const { resolveMediaUrl } = require('../../config/cloudStorage');

const fetchUserDetails = async (username) => {
  const userResult = await pool.query(
    'SELECT user_id, username, email, first_name, last_name, bio, profile_pic_url, created_at, followings_count, followers_count, posts_count FROM users WHERE username = $1',
    [username]
  );

  if (userResult.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  return userResult.rows[0];
};

const fetchUserById = async (userId) => {
  const userResult = await pool.query(
    'SELECT user_id, username, first_name, last_name, bio, profile_pic_url, created_at, followers_count, followings_count, posts_count FROM users WHERE user_id = $1',
    [userId]
  );

  if (userResult.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  return userResult.rows[0];
};

const fetchAllUsers = async () => {
  const query = `
    SELECT user_id, username, first_name, last_name, profile_pic_url, followers_count, followings_count
    FROM users
    ORDER BY created_at DESC
    LIMIT 20
  `;
  const result = await pool.query(query);
  return result.rows;
};

const updateUserProfile = async (userId, payload = {}) => {
  const updates = [];
  const values = [];
  let idx = 1;

  if (payload.first_name !== undefined) {
    const firstName = String(payload.first_name).trim();
    if (!firstName || firstName.length > 50) {
      throw new AppError('First name must be between 1 and 50 characters', 400);
    }
    updates.push(`first_name = $${idx++}`);
    values.push(firstName);
  }

  if (payload.last_name !== undefined) {
    const lastName = String(payload.last_name).trim();
    if (!lastName || lastName.length > 50) {
      throw new AppError('Last name must be between 1 and 50 characters', 400);
    }
    updates.push(`last_name = $${idx++}`);
    values.push(lastName);
  }

  if (payload.bio !== undefined) {
    const bio = payload.bio === null ? null : String(payload.bio).trim();
    if (bio && bio.length > 300) {
      throw new AppError('Bio cannot exceed 300 characters', 400);
    }
    updates.push(`bio = $${idx++}`);
    values.push(bio || null);
  }

  if (payload.profile_pic_url !== undefined) {
    const resolvedUrl = resolveMediaUrl(payload.profile_pic_url);
    updates.push(`profile_pic_url = $${idx++}`);
    values.push(resolvedUrl);
  }

  if (updates.length === 0) {
    throw new AppError('No profile fields provided to update', 400);
  }

  updates.push('updated_at = NOW()');
  values.push(userId);

  const query = `
    UPDATE users
    SET ${updates.join(', ')}
    WHERE user_id = $${idx}
    RETURNING user_id, username, email, first_name, last_name, bio, profile_pic_url, created_at, followers_count, followings_count, posts_count
  `;

  const result = await pool.query(query, values);

  if (result.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  return result.rows[0];
};

module.exports = {
  fetchUserDetails,
  fetchUserById,
  fetchAllUsers,
  updateUserProfile,
};
