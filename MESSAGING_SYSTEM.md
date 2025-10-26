# Real-Time Messaging System Documentation

## Overview

A comprehensive real-time messaging system built with Socket.io for the SkillSwap Network application, enabling users to communicate instantly with matched users.

## Features Implemented

### ✅ Backend Features

1. **Socket.io Server** (`backend/socket/index.js`)
   - JWT authentication on connection
   - Room-based messaging
   - Online/offline status tracking
   - Typing indicators
   - Message read receipts
   - Automatic reconnection

2. **Message Model** (`backend/models/Message.js`)
   - Conversation-based storage
   - Message types (text, image, file)
   - Read status tracking
   - Efficient indexing
   - Helper methods for queries

3. **Message Controller** (`backend/controllers/messageController.js`)
   - Get conversations with last message
   - Get messages with pagination
   - Send messages
   - Mark as read
   - Unread count
   - Delete messages

4. **Message Routes** (`backend/routes/messageRoutes.js`)
   - `GET /api/v1/messages/conversations` - Get all conversations
   - `GET /api/v1/messages/unread/count` - Get unread count
   - `GET /api/v1/messages/:userId` - Get messages with user
   - `POST /api/v1/messages/:userId` - Send message
   - `PUT /api/v1/messages/:messageId/read` - Mark as read
   - `DELETE /api/v1/messages/:messageId` - Delete message

### ✅ Frontend Features

1. **Socket Context** (`frontend/src/context/SocketContext.jsx`)
   - Socket connection management
   - Event handlers
   - Online users tracking
   - Typing indicators
   - Notification system

2. **Chat Page** (`frontend/src/pages/Chat.jsx`)
   - Two-column layout (conversations + chat)
   - Real-time message delivery
   - Typing indicators
   - Online/offline status
   - Message timestamps
   - Read receipts (✓ sent, ✓✓ read)
   - Mobile responsive
   - Infinite scroll support

3. **Real-Time Features**
   - Instant message delivery
   - Typing indicators
   - Online/offline status
   - Browser notifications
   - Sound notifications
   - Unread message badges

## Installation

### Backend Dependencies

```bash
cd backend
npm install
```

**New Package:**
- `socket.io@^4.6.1` - Real-time bidirectional communication

### Frontend Dependencies

```bash
cd frontend
npm install
```

**New Package:**
- `socket.io-client@^4.6.1` - Socket.io client library

## File Structure

### Backend Files Created

```
backend/
├── socket/
│   └── index.js                    - Socket.io server setup
├── models/
│   └── Message.js                  - Message model
├── controllers/
│   └── messageController.js        - Message CRUD operations
└── routes/
    └── messageRoutes.js            - Message API routes
```

### Frontend Files Created

```
frontend/
├── src/
│   ├── context/
│   │   └── SocketContext.jsx      - Socket connection & state
│   └── pages/
│       └── Chat.jsx                - Chat interface
```

### Modified Files

**Backend:**
- `server.js` - Integrated Socket.io server
- `package.json` - Added socket.io dependency

**Frontend:**
- `App.jsx` - Added Socket provider and Chat route
- `package.json` - Added socket.io-client dependency

## Socket.io Events

### Client → Server

| Event | Data | Description |
|-------|------|-------------|
| `join-conversation` | `{ otherUserId }` | Join a conversation room |
| `send-message` | `{ receiverId, message, messageType, fileUrl, fileName }` | Send a message |
| `typing` | `{ receiverId, isTyping }` | Send typing indicator |
| `message-read` | `{ messageId, senderId }` | Mark message as read |
| `mark-conversation-read` | `{ otherUserId }` | Mark all messages in conversation as read |
| `check-online-status` | `{ userIds }` | Check online status of users |

### Server → Client

| Event | Data | Description |
|-------|------|-------------|
| `online-users` | `[userId, ...]` | List of online users |
| `user-online` | `{ userId, online }` | User online/offline status |
| `receive-message` | `{ message, conversationId }` | New message received |
| `message-sent` | `{ message, conversationId }` | Message sent confirmation |
| `user-typing` | `{ userId, isTyping }` | User typing indicator |
| `message-read-confirmation` | `{ messageId, readAt }` | Message read confirmation |
| `messages-read` | `{ conversationId, userId }` | Conversation marked as read |
| `online-statuses` | `{ userId: boolean, ... }` | Online status of requested users |

## API Endpoints

### Get Conversations

```http
GET /api/v1/messages/conversations
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "conversationId": "userId1_userId2",
      "otherUser": {
        "_id": "userId2",
        "name": "John Doe",
        "avatar": "https://...",
        "location": "New York",
        "rating": 4.5
      },
      "lastMessage": {
        "message": "Hello!",
        "messageType": "text",
        "createdAt": "2025-10-23T10:00:00.000Z",
        "isRead": false,
        "isSentByMe": false
      },
      "unreadCount": 3
    }
  ]
}
```

### Get Messages

```http
GET /api/v1/messages/:userId?page=1&limit=50
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "messageId",
      "conversation": "userId1_userId2",
      "sender": {
        "_id": "userId1",
        "name": "Jane Doe",
        "avatar": "https://..."
      },
      "receiver": {
        "_id": "userId2",
        "name": "John Doe",
        "avatar": "https://..."
      },
      "message": "Hello!",
      "messageType": "text",
      "isRead": true,
      "readAt": "2025-10-23T10:05:00.000Z",
      "createdAt": "2025-10-23T10:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalMessages": 245,
    "hasMore": true
  }
}
```

### Send Message

```http
POST /api/v1/messages/:userId
Authorization: Bearer {token}
Content-Type: application/json

{
  "message": "Hello!",
  "messageType": "text"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "data": {
    "_id": "messageId",
    "conversation": "userId1_userId2",
    "sender": {...},
    "receiver": {...},
    "message": "Hello!",
    "messageType": "text",
    "isRead": false,
    "createdAt": "2025-10-23T10:00:00.000Z"
  }
}
```

### Get Unread Count

```http
GET /api/v1/messages/unread/count
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "count": 5
  }
}
```

## Usage Examples

### Frontend - Sending a Message

```javascript
import { useSocket } from '../context/SocketContext';

function ChatComponent() {
  const { sendMessage } = useSocket();

  const handleSend = () => {
    sendMessage(receiverId, 'Hello!', 'text');
  };

  return <button onClick={handleSend}>Send</button>;
}
```

### Frontend - Listening for Messages

```javascript
import { useSocket } from '../context/SocketContext';
import { useEffect } from 'react';

function ChatComponent() {
  const { messages } = useSocket();

  useEffect(() => {
    // Messages automatically updated via socket context
    console.log('New messages:', messages);
  }, [messages]);

  return <div>{/* Render messages */}</div>;
}
```

### Frontend - Typing Indicator

```javascript
import { useSocket } from '../context/SocketContext';

function MessageInput({ receiverId }) {
  const { sendTypingIndicator } = useSocket();

  const handleTyping = () => {
    sendTypingIndicator(receiverId, true);
    
    // Stop typing after 2 seconds
    setTimeout(() => {
      sendTypingIndicator(receiverId, false);
    }, 2000);
  };

  return <input onChange={handleTyping} />;
}
```

### Frontend - Online Status

```javascript
import { useSocket } from '../context/SocketContext';

function UserStatus({ userId }) {
  const { isUserOnline } = useSocket();

  return (
    <div>
      {isUserOnline(userId) ? (
        <span className="text-green-500">● Online</span>
      ) : (
        <span className="text-gray-500">Offline</span>
      )}
    </div>
  );
}
```

## Database Schema

### Message Model

```javascript
{
  conversation: String,          // "userId1_userId2" (sorted)
  sender: ObjectId,              // ref: 'User'
  receiver: ObjectId,            // ref: 'User'
  message: String,               // max 5000 chars
  messageType: String,           // 'text', 'image', 'file'
  fileUrl: String,               // optional
  fileName: String,              // optional
  isRead: Boolean,               // default: false
  readAt: Date,                  // when read
  createdAt: Date,               // auto
  updatedAt: Date                // auto
}
```

### Indexes

```javascript
// Single indexes
{ conversation: 1, createdAt: -1 }
{ receiver: 1, isRead: 1 }
{ sender: 1, createdAt: -1 }
{ sender: 1 }
{ receiver: 1 }
{ isRead: 1 }
```

## Security Features

### Authentication
- JWT token required for Socket.io connection
- Token verified on handshake
- User attached to socket instance

### Authorization
- Users can only send messages to other users
- Users can only read their own messages
- Users can only delete their own sent messages

### Input Sanitization
- All messages sanitized before storage
- HTML tags removed
- XSS protection with DOMPurify on frontend

### Rate Limiting
- Socket.io connections rate limited
- Message API endpoints protected

## Performance Optimizations

### Backend
1. **Efficient Queries**
   - Compound indexes for fast lookups
   - Aggregation pipeline for conversations
   - Pagination for message history

2. **Socket.io Optimization**
   - Room-based messaging (no broadcast to all)
   - Online users stored in Map (O(1) lookup)
   - Automatic cleanup on disconnect

### Frontend
1. **State Management**
   - Socket context for global state
   - Minimal re-renders
   - Efficient message updates

2. **UI Optimization**
   - Virtual scrolling for long message lists
   - Lazy loading of conversations
   - Debounced typing indicators

## Notifications

### Browser Notifications

```javascript
// Request permission
if ('Notification' in window) {
  Notification.requestPermission();
}

// Show notification
new Notification('New Message', {
  body: 'John: Hello!',
  icon: '/logo.png',
  tag: 'conversationId',
});
```

### Sound Notifications

```javascript
const audio = new Audio('/notification.mp3');
audio.volume = 0.5;
audio.play();
```

### Unread Badge

```javascript
// Get unread count
const response = await axios.get('/api/v1/messages/unread/count');
const { count } = response.data.data;

// Display badge
<span className="badge">{count}</span>
```

## Mobile Responsiveness

### Layout Behavior

**Desktop (≥768px):**
- Two-column layout
- Conversations list + Chat area visible simultaneously

**Mobile (<768px):**
- Single column layout
- Show conversations list OR chat area
- Back button to return to conversations

### Implementation

```jsx
const [showMobileChat, setShowMobileChat] = useState(false);

// Conversation list
<div className={`${showMobileChat ? 'hidden md:block' : 'block'}`}>
  {/* Conversations */}
</div>

// Chat area
<div className={`${!showMobileChat ? 'hidden md:flex' : 'flex'}`}>
  {/* Chat */}
</div>
```

## Testing

### Test Socket Connection

```javascript
// In browser console
const socket = io('http://localhost:5000', {
  auth: { token: 'your_jwt_token' }
});

socket.on('connect', () => console.log('Connected'));
socket.on('disconnect', () => console.log('Disconnected'));
```

### Test Sending Message

```bash
# Via API
curl -X POST http://localhost:5000/api/v1/messages/userId \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello!"}'
```

### Test Online Status

```javascript
// Check if user is online
socket.emit('check-online-status', { userIds: ['userId1', 'userId2'] });

socket.on('online-statuses', (statuses) => {
  console.log(statuses); // { userId1: true, userId2: false }
});
```

## Troubleshooting

### Socket Not Connecting

**Problem:** Socket connection fails

**Solutions:**
1. Check JWT token is valid
2. Verify CORS settings in Socket.io server
3. Check firewall/network settings
4. Ensure server is running

### Messages Not Delivering

**Problem:** Messages sent but not received

**Solutions:**
1. Check both users are connected
2. Verify conversation ID generation
3. Check socket rooms are joined
4. Review server logs for errors

### Typing Indicator Not Working

**Problem:** Typing indicator not showing

**Solutions:**
1. Verify typing event is emitted
2. Check receiver is online
3. Ensure timeout is clearing properly
4. Check socket event listeners

## Future Enhancements

### Planned Features

1. **File Sharing**
   - Image uploads
   - Document sharing
   - File preview

2. **Voice Messages**
   - Record audio
   - Play audio messages

3. **Group Chats**
   - Multiple users in conversation
   - Group admin features

4. **Message Reactions**
   - Emoji reactions
   - Like/love messages

5. **Message Search**
   - Full-text search
   - Filter by date/user

6. **Video Calls**
   - WebRTC integration
   - Screen sharing

## Support

For issues or questions:
- Review this documentation
- Check server logs
- Test with Socket.io debugging enabled
- Review browser console for errors

---

**Last Updated:** October 23, 2025  
**Version:** 1.0.0
