const asyncHandler = require('../../utils/asyncHandler');
const { registerUser, loginUser, refreshUserToken, logoutUser } = require('./auth.service');
const { refreshTokenCookieOptions, accessTokenCookieOptions } = require('../../utils/generateToken');

const REFRESH_COOKIE_NAME = 'refreshToken';
const ACCESS_COOKIE_NAME = 'accessToken';

const register = asyncHandler(async (req, res) => {
  const { first_name, last_name, username, email, password } = req.body;

  const { accessToken, refreshToken, user } = await registerUser(
    first_name,
    last_name,
    username,
    email,
    password
  );

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshTokenCookieOptions());
  res.cookie(ACCESS_COOKIE_NAME, accessToken, accessTokenCookieOptions());

  res.status(201).json({
    status: 'success',
    data: { user },
  });
});

const login = asyncHandler(async (req, res) => {
  const { userId, password } = req.body;

  const { accessToken, refreshToken, user } = await loginUser(userId, password);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshTokenCookieOptions());
  res.cookie(ACCESS_COOKIE_NAME, accessToken, accessTokenCookieOptions());

  res.status(200).json({
    status: 'success',
    data: { user },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const cookies = req.cookies;

  if (!cookies?.[REFRESH_COOKIE_NAME]) {
    return res.status(401).json({ status: 'fail', message: 'Unauthorized' });
  }

  const { accessToken, refreshToken } = await refreshUserToken(cookies[REFRESH_COOKIE_NAME]);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshTokenCookieOptions());
  res.cookie(ACCESS_COOKIE_NAME, accessToken, accessTokenCookieOptions());

  res.status(200).json({
    status: 'success',
  });
});

const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  await logoutUser(refreshToken);

  const { maxAge: _refreshMaxAge, ...clearRefreshOptions } = refreshTokenCookieOptions();
  const { maxAge: _accessMaxAge, ...clearAccessOptions } = accessTokenCookieOptions();

  res.clearCookie(REFRESH_COOKIE_NAME, clearRefreshOptions);
  res.clearCookie(ACCESS_COOKIE_NAME, clearAccessOptions);

  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully',
  });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: { user: req.user },
  });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
};
