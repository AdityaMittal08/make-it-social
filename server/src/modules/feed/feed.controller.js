const feedService = require('./feed.service');
const asyncHandler = require('../../utils/asyncHandler');

const getFeed = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const posts = await feedService.getPersonalizedFeed(userId, req.query);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

const getRecentPosts = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const posts = await feedService.getRecentPosts(userId, req.query);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

const getTopPosts = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const posts = await feedService.getTopPosts(userId, req.query);

  res.status(200).json({
    status: 'success',
    data: { posts },
  });
});

module.exports = {
  getFeed,
  getRecentPosts,
  getTopPosts,
};
