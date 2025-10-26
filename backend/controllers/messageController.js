const Message = require('../models/Message');
const User = require('../models/User');
const { sanitizeString } = require('../utils/sanitizer');

/**
 * @desc    Get all conversations for logged-in user
 * @route   GET /api/v1/messages/conversations
 * @access  Private
 */
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get all messages where user is sender or receiver
    const messages = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: userId }, { receiver: userId }],
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$conversation',
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$receiver', userId] },
                    { $eq: ['$isRead', false] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $sort: { 'lastMessage.createdAt': -1 },
      },
    ]);

    // Get other user details for each conversation
    const conversations = await Promise.all(
      messages.map(async (conv) => {
        const lastMessage = conv.lastMessage;
        const otherUserId =
          lastMessage.sender.toString() === userId.toString()
            ? lastMessage.receiver
            : lastMessage.sender;

        const otherUser = await User.findById(otherUserId).select(
          'name avatar location rating'
        );

        return {
          conversationId: conv._id,
          otherUser,
          lastMessage: {
            message: lastMessage.message,
            messageType: lastMessage.messageType,
            createdAt: lastMessage.createdAt,
            isRead: lastMessage.isRead,
            isSentByMe: lastMessage.sender.toString() === userId.toString(),
          },
          unreadCount: conv.unreadCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: conversations,
    });
  } catch (error) {
    console.error('Error getting conversations:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Get all messages in a conversation
 * @route   GET /api/v1/messages/:userId
 * @access  Private
 */
exports.getMessages = async (req, res) => {
  try {
    const { userId: otherUserId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const conversationId = Message.generateConversationId(
      req.user._id,
      otherUserId
    );

    // Get messages with pagination
    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Message.countDocuments({ conversation: conversationId });

    // Mark messages as read
    await Message.markConversationAsRead(conversationId, req.user._id);

    res.status(200).json({
      success: true,
      data: messages.reverse(), // Reverse to show oldest first
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalMessages: count,
        hasMore: page * limit < count,
      },
    });
  } catch (error) {
    console.error('Error getting messages:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Send a message
 * @route   POST /api/v1/messages/:userId
 * @access  Private
 */
exports.sendMessage = async (req, res) => {
  try {
    const { userId: receiverId } = req.params;
    let { message, messageType = 'text', fileUrl, fileName } = req.body;

    // Sanitize message
    message = sanitizeString(message);

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required',
      });
    }

    // Check if receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found',
      });
    }

    // Generate conversation ID
    const conversationId = Message.generateConversationId(
      req.user._id,
      receiverId
    );

    // Create message
    const newMessage = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      receiver: receiverId,
      message,
      messageType,
      fileUrl,
      fileName,
    });

    // Populate sender info
    await newMessage.populate('sender', 'name avatar');
    await newMessage.populate('receiver', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: newMessage,
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Mark message as read
 * @route   PUT /api/v1/messages/:messageId/read
 * @access  Private
 */
exports.markAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    // Check if user is the receiver
    if (message.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to mark this message as read',
      });
    }

    message.isRead = true;
    message.readAt = new Date();
    await message.save();

    res.status(200).json({
      success: true,
      message: 'Message marked as read',
      data: message,
    });
  } catch (error) {
    console.error('Error marking message as read:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Get unread message count
 * @route   GET /api/v1/messages/unread/count
 * @access  Private
 */
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Message.getUnreadCount(req.user._id);

    res.status(200).json({
      success: true,
      data: { count },
    });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Delete a message
 * @route   DELETE /api/v1/messages/:messageId
 * @access  Private
 */
exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    // Check if user is the sender
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this message',
      });
    }

    await message.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
