const postsService = require('./posts.service');
const asyncHandler = require('../../utils/asyncHandler');

const createPost = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const userId = req.user.id;

  const newPost = await postsService.createPost(userId, content);

  res.status(201).json({
    status: 'success',
    data: {
      post: newPost,
    },
  });
});

const deletePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const userId = req.user.id;

  await postsService.deletePost(postId, userId);

  res.status(200).json({
    status: 'success',
    message: 'Post deleted successfully!',
  });
});

const getPostById = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const userId = req.user.id;

  const post = await postsService.getPostById(postId, userId);

  res.status(200).json({
    status: 'success',
    data: { post },
  });
});

const getAllPostsUser = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const posts = await postsService.getAllPostsUser(userId, userId);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

const getLikedPostsUser = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const posts = await postsService.getInteractedPostsUser(userId, 'like', userId);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

const getDislikedPostsUser = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const posts = await postsService.getInteractedPostsUser(userId, 'dislike', userId);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

const getAllPostsByUsername = asyncHandler(async (req, res) => {
  const { username } = req.params;
  const viewerId = req.user.id;
  const posts = await postsService.getAllPostsByUsername(username, viewerId);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

const getLikedPostsByUsername = asyncHandler(async (req, res) => {
  const { username } = req.params;
  const viewerId = req.user.id;
  const posts = await postsService.getInteractedPostsByUsername(username, 'like', viewerId);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

const getDislikedPostsByUsername = asyncHandler(async (req, res) => {
  const { username } = req.params;
  const viewerId = req.user.id;
  const posts = await postsService.getInteractedPostsByUsername(username, 'dislike', viewerId);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

const getAllPostsFeed = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const posts = await postsService.getAllPostsFeed(userId);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

const sharePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const result = await postsService.sharePost(postId);

  res.status(200).json({
    status: 'success',
    data: result,
  });
});

module.exports = {
  createPost,
  deletePost,
  getPostById,
  getAllPostsUser,
  getLikedPostsUser,
  getDislikedPostsUser,
  getAllPostsByUsername,
  getLikedPostsByUsername,
  getDislikedPostsByUsername,
  getAllPostsFeed,
  sharePost,
};
