const express = require('express');
const feedController = require('./feed.controller');
const verifyJWT = require('../../middlewares/verifyJWT');

const router = express.Router();

router.use(verifyJWT);

router.get('/', feedController.getFeed);
router.get('/recent', feedController.getRecentPosts);
router.get('/top', feedController.getTopPosts);

module.exports = router;
