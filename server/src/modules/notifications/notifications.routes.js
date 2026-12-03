const express = require('express');
const notificationsController = require('./notifications.controller');
const verifyJWT = require('../../middlewares/verifyJWT');

const router = express.Router();

router.use(verifyJWT);

router.get('/', notificationsController.getNotifications);
router.patch('/read', notificationsController.markNotificationsRead);
router.patch('/:notificationId/read', notificationsController.markNotificationsRead);

module.exports = router;
