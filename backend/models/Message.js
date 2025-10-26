const mongoose = require('mongoose');

/**
 * Message Schema for real-time chat
 */
const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: String,
      required: true,
      index: true,
      // Format: "userId1_userId2" (sorted alphabetically)
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: true,
      maxlength: 5000,
    },
    messageType: {
      type: String,
      enum: ['text', 'image', 'file'],
      default: 'text',
    },
    fileUrl: {
      type: String,
      // URL for image or file attachments
    },
    fileName: {
      type: String,
      // Original filename for file attachments
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, isRead: 1 });
messageSchema.index({ sender: 1, createdAt: -1 });

/**
 * Generate conversation ID from two user IDs
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @returns {string} - Conversation ID
 */
messageSchema.statics.generateConversationId = function (userId1, userId2) {
  const ids = [userId1.toString(), userId2.toString()].sort();
  return `${ids[0]}_${ids[1]}`;
};

/**
 * Get unread message count for a user
 * @param {string} userId - User ID
 * @returns {number} - Count of unread messages
 */
messageSchema.statics.getUnreadCount = async function (userId) {
  return await this.countDocuments({
    receiver: userId,
    isRead: false,
  });
};

/**
 * Mark messages as read
 * @param {string} conversationId - Conversation ID
 * @param {string} userId - User ID (receiver)
 */
messageSchema.statics.markConversationAsRead = async function (conversationId, userId) {
  await this.updateMany(
    {
      conversation: conversationId,
      receiver: userId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    }
  );
};

/**
 * Get last message in a conversation
 * @param {string} conversationId - Conversation ID
 * @returns {object} - Last message
 */
messageSchema.statics.getLastMessage = async function (conversationId) {
  return await this.findOne({ conversation: conversationId })
    .sort({ createdAt: -1 })
    .select('message messageType createdAt isRead');
};

module.exports = mongoose.model('Message', messageSchema);
