const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

/**
 * Parses and clamps limit/offset/page/cursor query parameters consistently.
 */
const parsePagination = (query = {}, defaultLimit = DEFAULT_LIMIT) => {
  const rawLimit = Number.parseInt(query.limit, 10);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0
    ? Math.min(rawLimit, MAX_LIMIT)
    : Math.min(defaultLimit, MAX_LIMIT);

  const rawPage = Number.parseInt(query.page, 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const rawOffset = Number.parseInt(query.offset, 10);
  const offset = Number.isFinite(rawOffset) && rawOffset >= 0
    ? rawOffset
    : (page - 1) * limit;

  const cursor = query.cursor ? String(query.cursor) : null;

  return { limit, page, offset, cursor };
};

module.exports = {
  DEFAULT_LIMIT,
  MAX_LIMIT,
  parsePagination,
};
