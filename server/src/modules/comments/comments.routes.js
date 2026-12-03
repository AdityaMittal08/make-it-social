const express = require('express');
const commentsController = require('./comments.controller');
const verifyJWT = require('../../middlewares/verifyJWT');

const router = express.Router();

router.use(verifyJWT);

router.route('/post/:postId')
  .get(commentsController.getAllCommentsPost)
  .post(commentsController.createComment);

router.route('/user')
  .get(commentsController.getAllCommentsUser);

router.route('/user/:username')
  .get(commentsController.getAllCommentsByUsername);

router.route('/:commentId')
  .delete(commentsController.deleteComment);

module.exports = router;
