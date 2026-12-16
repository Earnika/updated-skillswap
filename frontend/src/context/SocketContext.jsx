import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [typingUsers, setTypingUsers] = useState({});
  const { user } = useAuth();

  // Initialize socket connection
  useEffect(() => {
    if (user) {
      const token = localStorage.getItem('token'); // Or get from cookies
      
      const socketUrl =
        import.meta.env.VITE_SOCKET_URL ||
        (import.meta.env.VITE_API_URL
          ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
          : 'http://localhost:5000');

      const newSocket = io(socketUrl, {
        auth: {
          token,
        },
        withCredentials: true,
      });

      newSocket.on('connect', () => {
        console.log('✅ Socket connected');
      });

      newSocket.on('disconnect', () => {
        console.log('❌ Socket disconnected');
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error.message);
      });

      // Handle online users
      newSocket.on('online-users', (users) => {
        setOnlineUsers(users);
      });

      // Handle user online/offline status
      newSocket.on('user-online', ({ userId, online }) => {
        setOnlineUsers((prev) => {
          if (online) {
            return [...new Set([...prev, userId])];
          } else {
            return prev.filter((id) => id !== userId);
          }
        });
      });

      // Handle incoming messages
      newSocket.on('receive-message', (message) => {
        setMessages((prev) => [...prev, message]);
        setUnreadCount((prev) => prev + 1);
        
        // Play notification sound
        playNotificationSound();
        
        // Show browser notification
        showNotification(message);
      });

      // Handle message sent confirmation
      newSocket.on('message-sent', (message) => {
        setMessages((prev) => [...prev, message]);
      });

      // Handle typing indicator
      newSocket.on('user-typing', ({ userId, isTyping }) => {
        setTypingUsers((prev) => ({
          ...prev,
          [userId]: isTyping,
        }));
      });

      // Handle message read confirmation
      newSocket.on('message-read-confirmation', ({ messageId, readAt }) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg._id === messageId ? { ...msg, isRead: true, readAt } : msg
          )
        );
      });

      // Handle messages read
      newSocket.on('messages-read', ({ conversationId }) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.conversation === conversationId && msg.sender === user._id
              ? { ...msg, isRead: true, readAt: new Date() }
              : msg
          )
        );
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [user]);

  // Join conversation
  const joinConversation = useCallback(
    (otherUserId) => {
      if (socket) {
        socket.emit('join-conversation', { otherUserId });
      }
    },
    [socket]
  );

  // Send message
  const sendMessage = useCallback(
    (receiverId, message, messageType = 'text', fileUrl = null, fileName = null) => {
      if (socket) {
        socket.emit('send-message', {
          receiverId,
          message,
          messageType,
          fileUrl,
          fileName,
        });
      }
    },
    [socket]
  );

  // Send typing indicator
  const sendTypingIndicator = useCallback(
    (receiverId, isTyping) => {
      if (socket) {
        socket.emit('typing', { receiverId, isTyping });
      }
    },
    [socket]
  );

  // Mark message as read
  const markMessageAsRead = useCallback(
    (messageId, senderId) => {
      if (socket) {
        socket.emit('message-read', { messageId, senderId });
      }
    },
    [socket]
  );

  // Mark conversation as read
  const markConversationAsRead = useCallback(
    (otherUserId) => {
      if (socket) {
        socket.emit('mark-conversation-read', { otherUserId });
      }
    },
    [socket]
  );

  // Check online status
  const checkOnlineStatus = useCallback(
    (userIds) => {
      if (socket) {
        socket.emit('check-online-status', { userIds });
        
        return new Promise((resolve) => {
          socket.once('online-statuses', (statuses) => {
            resolve(statuses);
          });
        });
      }
    },
    [socket]
  );

  // Check if user is online
  const isUserOnline = useCallback(
    (userId) => {
      return onlineUsers.includes(userId);
    },
    [onlineUsers]
  );

  // Play notification sound
  const playNotificationSound = () => {
    const audio = new Audio('/notification.mp3');
    audio.volume = 0.5;
    audio.play().catch((error) => {
      console.log('Could not play notification sound:', error);
    });
  };

  // Show browser notification
  const showNotification = (message) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('New Message', {
        body: `${message.sender.name}: ${message.message}`,
        icon: message.sender.avatar || '/logo.png',
        tag: message.conversation,
      });
    }
  };

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const value = {
    socket,
    onlineUsers,
    messages,
    unreadCount,
    typingUsers,
    joinConversation,
    sendMessage,
    sendTypingIndicator,
    markMessageAsRead,
    markConversationAsRead,
    checkOnlineStatus,
    isUserOnline,
    setMessages,
    setUnreadCount,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};
