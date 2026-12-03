const express = require('express');
const postsController = require('./posts.controller');
const verifyJWT = require('../../middlewares/verifyJWT');

const router = express.Router();

router.use(verifyJWT);

router.route('/')
  .get(postsController.getAllPostsUser)
  .post(postsController.createPost);

router.route('/liked')
  .get(postsController.getLikedPostsUser);

router.route('/disliked')
  .get(postsController.getDislikedPostsUser);

router.route('/home')
  .get(postsController.getAllPostsFeed);

router.route('/user/:username')
  .get(postsController.getAllPostsByUsername);

router.route('/user/:username/liked')
  .get(postsController.getLikedPostsByUsername);

router.route('/user/:username/disliked')
  .get(postsController.getDislikedPostsByUsername);

router.route('/:postId/share')
  .post(postsController.sharePost);

router.route('/:postId')
  .get(postsController.getPostById)
  .delete(postsController.deletePost);

module.exports = router;
