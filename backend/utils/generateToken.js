const jwt = require('jsonwebtoken');

/**
 * Generate access token (short-lived)
 * @param {string} id - User ID
 * @returns {string} - JWT token
 */
const generateAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d', // 7 days (reduced from 30d for security)
  });
};

/**
 * Generate refresh token (long-lived)
 * @param {string} id - User ID
 * @returns {string} - JWT refresh token
 */
const generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, {
    expiresIn: '30d', // 30 days
  });
};

/**
 * Verify access token
 * @param {string} token - JWT token to verify
 * @returns {object} - Decoded token payload
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

/**
 * Verify refresh token
 * @param {string} token - JWT refresh token to verify
 * @returns {object} - Decoded token payload
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
};

/**
 * Set token in HTTP-only cookie
 * @param {object} res - Express response object
 * @param {string} token - JWT token
 * @param {string} name - Cookie name
 */
const setTokenCookie = (res, token, name = 'token') => {
  const isProduction = process.env.NODE_ENV === 'production';
  const cookieOptions = {
    httpOnly: true, // Prevent XSS attacks
    secure: isProduction, // HTTPS only in production
    sameSite: isProduction ? 'none' : 'lax', // Allow cross-site cookies between Vercel and Render
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  res.cookie(name, token, cookieOptions);
};

/**
 * Clear token cookie
 * @param {object} res - Express response object
 * @param {string} name - Cookie name
 */
const clearTokenCookie = (res, name = 'token') => {
  const isProduction = process.env.NODE_ENV === 'production';
  res.cookie(name, '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    expires: new Date(0),
  });
};

// Backward compatibility
const generateToken = generateAccessToken;

module.exports = {
  generateToken,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  setTokenCookie,
  clearTokenCookie,
};
