const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const User = require('../models/User');

// Store online users: { userId: socketId }
const onlineUsers = new Map();

/**
 * Initialize Socket.io server
 * @param {object} server - HTTP server instance
 * @returns {object} - Socket.io instance
 */
const initializeSocket = (server) => {
  const allowedOrigin = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const io = new Server(server, {
    cors: {
      origin: allowedOrigin,
      credentials: true,
      methods: ['GET', 'POST'],
    },
    pingTimeout: 60000,
  });

  // Authentication middleware (optional)
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        // Allow connection without authentication
        socket.authenticated = false;
        return next();
      }

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        // Allow connection but mark as unauthenticated
        socket.authenticated = false;
        return next();
      }

      // Attach user to socket
      socket.userId = user._id.toString();
      socket.user = user;
      socket.authenticated = true;
      
      next();
    } catch (error) {
      console.error('Socket authentication error:', error.message);
      // Allow connection but mark as unauthenticated
      socket.authenticated = false;
      next();
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    if (socket.authenticated && socket.userId) {
      console.log(`✅ User connected: ${socket.userId}`);

      // Add user to online users
      onlineUsers.set(socket.userId, socket.id);

      // Broadcast user online status
      socket.broadcast.emit('user-online', {
        userId: socket.userId,
        online: true,
      });

      // Join user's personal room
      socket.join(socket.userId);

      // Send online users list to newly connected user
      socket.emit('online-users', Array.from(onlineUsers.keys()));
    } else {
      console.log(`✅ Guest connected: ${socket.id}`);
    }

    /**
     * Join conversation room
     */
    socket.on('join-conversation', async ({ otherUserId }) => {
      try {
        const conversationId = Message.generateConversationId(socket.userId, otherUserId);
        socket.join(conversationId);
        console.log(`User ${socket.userId} joined conversation: ${conversationId}`);

        // Mark messages as read
        await Message.markConversationAsRead(conversationId, socket.userId);

        // Notify other user that messages were read
        const otherUserSocketId = onlineUsers.get(otherUserId);
        if (otherUserSocketId) {
          io.to(otherUserSocketId).emit('messages-read', {
            conversationId,
            userId: socket.userId,
          });
        }
      } catch (error) {
        console.error('Error joining conversation:', error);
        socket.emit('error', { message: 'Failed to join conversation' });
      }
    });

    /**
     * Send message
     */
    socket.on('send-message', async (data) => {
      try {
        const { receiverId, message, messageType = 'text', fileUrl, fileName } = data;

        // Validate input
        if (!receiverId || !message) {
          return socket.emit('error', { message: 'Receiver and message are required' });
        }

        // Generate conversation ID
        const conversationId = Message.generateConversationId(socket.userId, receiverId);

        // Save message to database
        const newMessage = await Message.create({
          conversation: conversationId,
          sender: socket.userId,
          receiver: receiverId,
          message,
          messageType,
          fileUrl,
          fileName,
        });

        // Populate sender info
        await newMessage.populate('sender', 'name avatar');

        // Send to receiver if online
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('receive-message', {
            ...newMessage.toObject(),
            conversationId,
          });
        }

        // Send confirmation to sender
        socket.emit('message-sent', {
          ...newMessage.toObject(),
          conversationId,
        });

        console.log(`Message sent from ${socket.userId} to ${receiverId}`);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    /**
     * Typing indicator
     */
    socket.on('typing', ({ receiverId, isTyping }) => {
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('user-typing', {
          userId: socket.userId,
          isTyping,
        });
      }
    });

    /**
     * Mark message as read
     */
    socket.on('message-read', async ({ messageId, senderId }) => {
      try {
        const message = await Message.findByIdAndUpdate(
          messageId,
          {
            isRead: true,
            readAt: new Date(),
          },
          { new: true }
        );

        if (message) {
          // Notify sender
          const senderSocketId = onlineUsers.get(senderId);
          if (senderSocketId) {
            io.to(senderSocketId).emit('message-read-confirmation', {
              messageId,
              readAt: message.readAt,
            });
          }
        }
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    });

    /**
     * Mark conversation as read
     */
    socket.on('mark-conversation-read', async ({ otherUserId }) => {
      try {
        const conversationId = Message.generateConversationId(socket.userId, otherUserId);
        await Message.markConversationAsRead(conversationId, socket.userId);

        // Notify other user
        const otherUserSocketId = onlineUsers.get(otherUserId);
        if (otherUserSocketId) {
          io.to(otherUserSocketId).emit('messages-read', {
            conversationId,
            userId: socket.userId,
          });
        }
      } catch (error) {
        console.error('Error marking conversation as read:', error);
      }
    });

    /**
     * Get online status
     */
    socket.on('check-online-status', ({ userIds }) => {
      const onlineStatuses = {};
      userIds.forEach((userId) => {
        onlineStatuses[userId] = onlineUsers.has(userId);
      });
      socket.emit('online-statuses', onlineStatuses);
    });

    /**
     * Disconnect handler
     */
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.userId}`);
      
      // Remove from online users
      onlineUsers.delete(socket.userId);

      // Broadcast user offline status
      socket.broadcast.emit('user-online', {
        userId: socket.userId,
        online: false,
      });
    });

    /**
     * Error handler
     */
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  return io;
};

/**
 * Get online users
 * @returns {Array} - Array of online user IDs
 */
const getOnlineUsers = () => {
  return Array.from(onlineUsers.keys());
};

/**
 * Check if user is online
 * @param {string} userId - User ID
 * @returns {boolean}
 */
const isUserOnline = (userId) => {
  return onlineUsers.has(userId);
};

module.exports = {
  initializeSocket,
  getOnlineUsers,
  isUserOnline,
};
