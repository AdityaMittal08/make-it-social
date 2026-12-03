const searchService = require('./search.service');
const asyncHandler = require('../../utils/asyncHandler');

const search = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const q = req.query.q || '';

  const results = await searchService.searchAll(userId, q, req.query);

  res.status(200).json({
    status: 'success',
    data: results,
  });
});

module.exports = {
  search,
};
