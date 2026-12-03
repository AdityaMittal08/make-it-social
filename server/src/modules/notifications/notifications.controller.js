const notificationsService = require('./notifications.service');
const asyncHandler = require('../../utils/asyncHandler');

const getNotifications = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const result = await notificationsService.getUserNotifications(userId, req.query);

  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const markNotificationsRead = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const notificationId = req.params.notificationId || null;

  const result = await notificationsService.markAsRead(userId, notificationId);

  res.status(200).json({
    status: 'success',
    data: result,
  });
});

module.exports = {
  getNotifications,
  markNotificationsRead,
};
