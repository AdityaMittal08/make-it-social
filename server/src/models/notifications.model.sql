CREATE TABLE IF NOT EXISTS notifications (
  notification_id SERIAL PRIMARY KEY,
  recipient_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  actor_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('like', 'dislike', 'comment', 'follow')),
  post_id INT REFERENCES posts(post_id) ON DELETE CASCADE,
  comment_id INT REFERENCES comments(comment_id) ON DELETE CASCADE,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT cannot_notify_self CHECK (recipient_id <> actor_id)
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient_created
  ON notifications(recipient_id, is_read, created_at DESC);
