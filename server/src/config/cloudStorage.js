const env = require('./env');
const AppError = require('../utils/AppError');

const ALLOWED_IMAGE_MIME_PREFIXES = [
  'data:image/png;base64,',
  'data:image/jpeg;base64,',
  'data:image/jpg;base64,',
  'data:image/webp;base64,',
  'data:image/gif;base64,',
];

const MAX_DATA_URL_LENGTH = 500_000;

/**
 * Validates and normalizes a media or profile picture URL before persistence.
 * Supports HTTP(S) URLs and bounded base64 image data URLs, leaving room to
 * swap in a signed cloud upload provider (e.g., S3 or Cloudinary) via env.cloudStorage.
 */
const resolveMediaUrl = (rawUrl) => {
  if (rawUrl === undefined) {
    return undefined;
  }

  if (rawUrl === null || String(rawUrl).trim() === '') {
    return null;
  }

  const trimmed = String(rawUrl).trim();

  const isDataUrl = ALLOWED_IMAGE_MIME_PREFIXES.some((prefix) =>
    trimmed.toLowerCase().startsWith(prefix)
  );

  if (isDataUrl) {
    if (trimmed.length > MAX_DATA_URL_LENGTH) {
      throw new AppError('Image payload is too large', 400);
    }
    return trimmed;
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError('Profile picture must be a valid HTTP(S) URL or image data URL', 400);
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new AppError('Profile picture URL must use http or https', 400);
  }

  return trimmed;
};

const getStorageConfig = () => ({
  provider: env.cloudStorage.provider,
  bucket: env.cloudStorage.bucket,
  baseUrl: env.cloudStorage.baseUrl,
});

module.exports = {
  resolveMediaUrl,
  getStorageConfig,
};
