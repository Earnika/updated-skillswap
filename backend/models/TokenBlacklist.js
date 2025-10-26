const mongoose = require('mongoose');

/**
 * Token Blacklist Schema
 * Store invalidated tokens (logout, password reset, etc.)
 */
const tokenBlacklistSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reason: {
      type: String,
      enum: ['logout', 'password_change', 'account_deletion', 'security'],
      default: 'logout',
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Automatically delete expired tokens (TTL index)
tokenBlacklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

/**
 * Check if token is blacklisted
 * @param {string} token - Token to check
 * @returns {boolean}
 */
tokenBlacklistSchema.statics.isBlacklisted = async function (token) {
  const blacklisted = await this.findOne({ token });
  return !!blacklisted;
};

/**
 * Add token to blacklist
 * @param {string} token - Token to blacklist
 * @param {string} userId - User ID
 * @param {string} reason - Reason for blacklisting
 * @param {Date} expiresAt - Token expiration date
 */
tokenBlacklistSchema.statics.addToBlacklist = async function (token, userId, reason = 'logout', expiresAt) {
  try {
    await this.create({
      token,
      user: userId,
      reason,
      expiresAt: expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days default
    });
  } catch (error) {
    // Ignore duplicate key errors (token already blacklisted)
    if (error.code !== 11000) {
      throw error;
    }
  }
};

/**
 * Remove user's tokens from blacklist
 * @param {string} userId - User ID
 */
tokenBlacklistSchema.statics.removeUserTokens = async function (userId) {
  await this.deleteMany({ user: userId });
};

module.exports = mongoose.model('TokenBlacklist', tokenBlacklistSchema);
