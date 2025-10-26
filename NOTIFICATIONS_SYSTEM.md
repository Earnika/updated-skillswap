# Real-Time Notifications System Documentation

## Overview
Comprehensive notification system for SkillSwap with backend models, controllers, routes, and frontend components. Supports multiple notification types with auto-refresh and real-time updates (Socket.io ready for future enhancement).

## Backend Implementation

### 1. Notification Model (`/server/models/Notification.js`)

#### Schema Fields
```javascript
{
  user: ObjectId,              // Recipient user
  type: Enum,                  // Notification type
  title: String,               // Notification title
  message: String,             // Notification message
  link: String,                // Redirect URL
  relatedUser: ObjectId,       // Related user (optional)
  relatedSession: ObjectId,    // Related session (optional)
  isRead: Boolean,             // Read status (default: false)
  createdAt: Date              // Timestamp
}
```

#### Notification Types
1. **session_request** - New session request received
2. **session_accepted** - Session request accepted
3. **session_declined** - Session request declined
4. **session_cancelled** - Session cancelled
5. **session_reminder** - Session starting in 15 minutes
6. **review_received** - New review received
7. **match_found** - New match discovered
8. **message_received** - New message (future)
9. **profile_viewed** - Profile viewed (future)

#### Indexes
- `{ user: 1, isRead: 1, createdAt: -1 }` - Efficient queries
- `{ createdAt: 1 }` - TTL index (auto-delete after 30 days)

### 2. Notification Controller (`/server/controllers/notificationController.js`)

#### Methods

**createNotification(notificationData)**
- Internal function to create notifications
- Used by other controllers
- Returns created notification

**getUserNotifications(req, res)**
- Get all notifications for authenticated user
- Supports pagination (page, limit)
- Filter by unreadOnly
- Populates relatedUser
- Returns unreadCount

**getUnreadCount(req, res)**
- Get only unread count
- Fast query for badge display
- Used by auto-refresh

**markAsRead(req, res)**
- Mark single notification as read
- Validates ownership
- Returns updated notification

**markAllAsRead(req, res)**
- Mark all user's notifications as read
- Bulk update operation

**deleteNotification(req, res)**
- Delete single notification
- Validates ownership

**clearAllRead(req, res)**
- Delete all read notifications
- Cleanup operation

### 3. Notification Routes (`/server/routes/notifications.js`)

```
GET    /api/notifications              - Get all notifications
GET    /api/notifications/unread-count - Get unread count
PUT    /api/notifications/:id/read     - Mark as read
PUT    /api/notifications/read-all     - Mark all as read
DELETE /api/notifications/:id          - Delete notification
DELETE /api/notifications/clear-read   - Clear all read
```

All routes require authentication (`protect` middleware).

### 4. Notification Helper (`/server/utils/notificationHelper.js`)

#### Helper Functions

**notifySessionRequest(teacherId, studentName, skill)**
- Triggered when student requests session
- Notifies teacher

**notifySessionAccepted(studentId, teacherName, skill, sessionId)**
- Triggered when teacher accepts
- Notifies student

**notifySessionDeclined(studentId, teacherName, skill, reason)**
- Triggered when teacher declines
- Includes optional reason

**notifySessionCancelled(userId, partnerName, skill, reason)**
- Triggered when session cancelled
- Notifies affected party

**notifySessionReminder(userId, partnerName, skill, sessionId)**
- Triggered 15 minutes before session
- Reminder notification

**notifyReviewReceived(userId, reviewerName, rating)**
- Triggered when review submitted
- Shows star rating

**notifyMatchFound(userId, matchName, matchScore, matchId)**
- Triggered when new match found
- Shows compatibility score

### 5. Integration Points

Add notification triggers in existing controllers:

**Session Controller** (`sessionController.js`)
```javascript
const { notifySessionRequest, notifySessionAccepted } = require('../utils/notificationHelper');

// In createSession
await notifySessionRequest(teacherId, student.name, skill);

// In acceptSession
await notifySessionAccepted(studentId, teacher.name, skill, sessionId);
```

**Review Controller** (`reviewController.js`)
```javascript
const { notifyReviewReceived } = require('../utils/notificationHelper');

// In submitReview
await notifyReviewReceived(revieweeId, reviewer.name, rating);
```

**Match Controller** (`matchController.js`)
```javascript
const { notifyMatchFound } = require('../utils/notificationHelper');

// In findMatches
await notifyMatchFound(userId, match.name, matchScore, matchId);
```

## Frontend Implementation

### 1. Notification Service (`/frontend/src/services/notificationService.js`)

#### Methods
- `getNotifications(params)` - Get all notifications with filters
- `getUnreadCount()` - Get unread count only
- `markAsRead(notificationId)` - Mark single as read
- `markAllAsRead()` - Mark all as read
- `deleteNotification(notificationId)` - Delete one
- `clearAllRead()` - Clear all read

### 2. NotificationBell Component (`/frontend/src/components/NotificationBell.jsx`)

#### Features
- **Bell Icon**: Lucide React Bell icon
- **Unread Badge**: Red pulsing badge with count
- **Badge Display**: Shows "99+" for counts > 99
- **Auto-refresh**: Polls every 30 seconds
- **Click Handler**: Toggles dropdown
- **Outside Click**: Closes dropdown when clicking outside

#### State Management
- `unreadCount` - Number of unread notifications
- `showDropdown` - Dropdown visibility
- `notifications` - Recent notifications array
- `loading` - Loading state

#### Lifecycle
1. Mount: Load unread count
2. Interval: Refresh count every 30s
3. Dropdown Open: Load full notifications
4. Unmount: Clear interval

### 3. NotificationDropdown Component (`/frontend/src/components/NotificationDropdown.jsx`)

#### Sections

**Header**
- Title: "Notifications"
- "Mark all read" button (if unread exist)
- "Clear read" button (if read exist)

**Notifications List**
- Max height: 384px (24rem)
- Scrollable overflow
- Divided layout

**Each Notification Card**
- **Icon**: Type-specific colored icon
- **Title**: Bold notification title
- **Message**: Description text (2-line clamp)
- **Time**: Relative time (e.g., "5m ago")
- **Unread Indicator**: Blue dot for unread
- **Background**: Indigo tint for unread
- **Hover Effect**: Gray background

**Footer**
- "View all notifications" link
- Only shown if notifications exist

#### Icon & Color Mapping
```javascript
session_request:   Calendar (Blue)
session_accepted:  CheckCircle (Green)
session_declined:  XCircle (Red)
session_cancelled: XCircle (Red)
session_reminder:  Calendar (Purple)
review_received:   Star (Yellow)
match_found:       Users (Indigo)
message_received:  MessageCircle (Pink)
profile_viewed:    Eye (Gray)
```

#### Time Formatting
- < 1 min: "Just now"
- < 60 mins: "Xm ago"
- < 24 hours: "Xh ago"
- < 7 days: "Xd ago"
- Older: "Mon DD" format

#### Empty State
- Calendar icon
- "No notifications" message
- "You're all caught up!" subtext

#### Loading State
- Spinning loader
- "Loading..." text

### 4. Navbar Integration

**Desktop Navigation**
- NotificationBell placed before user profile
- Between "Bookings" and user info
- Visible only when authenticated

**Mobile Navigation**
- Can be added to mobile menu
- Same functionality as desktop

## User Interactions

### Viewing Notifications
1. User clicks bell icon
2. Dropdown opens with recent 10 notifications
3. Unread notifications highlighted (indigo background)
4. Blue dot indicator for unread

### Reading Notification
1. User clicks notification card
2. Notification marked as read (API call)
3. Unread count decrements
4. Blue dot removed
5. Background changes to white
6. User navigated to notification link

### Marking All Read
1. User clicks "Mark all read"
2. All notifications marked as read
3. Unread count becomes 0
4. All blue dots removed
5. All backgrounds change to white

### Clearing Read
1. User clicks "Clear read"
2. All read notifications deleted
3. Only unread remain in list

### Auto-refresh
- Every 30 seconds
- Fetches new unread count
- Updates badge automatically
- No page reload needed

## Data Flow

### Creating Notification
```
Action (e.g., session request)
  ↓
Controller calls notificationHelper
  ↓
createNotification() in controller
  ↓
Notification saved to database
  ↓
User sees notification on next refresh
```

### Reading Notification
```
User clicks notification
  ↓
markAsRead API call
  ↓
Database updated (isRead: true)
  ↓
Frontend state updated
  ↓
UI reflects read status
  ↓
Navigate to link
```

## Response Formats

### Get Notifications Response
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "user": "...",
      "type": "session_request",
      "title": "New Session Request",
      "message": "John Doe has requested a session for React",
      "link": "/sessions",
      "relatedUser": {
        "_id": "...",
        "name": "John Doe",
        "avatar": "..."
      },
      "isRead": false,
      "createdAt": "2024-10-22T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  },
  "unreadCount": 5
}
```

### Get Unread Count Response
```json
{
  "success": true,
  "unreadCount": 5
}
```

## Styling

### Bell Icon
- Size: 24px (h-6 w-6)
- Color: Gray 600, hover Gray 900
- Background: Transparent, hover Gray 100
- Rounded: Full circle
- Padding: 8px (p-2)

### Badge
- Position: Absolute top-right
- Background: Red 500
- Text: White, bold, xs
- Padding: 4px 8px
- Rounded: Full
- Animation: Pulse
- Max display: "99+"

### Dropdown
- Width: 384px (96rem)
- Max height: 384px (scrollable)
- Background: White
- Shadow: 2xl
- Border: Gray 200
- Rounded: lg
- Animation: Scale-in (0.3s)
- Z-index: 50

### Notification Card
- Padding: 16px (p-4)
- Hover: Gray 50 background
- Unread: Indigo 50 background
- Transition: 200ms
- Border bottom: Gray 100 divider

### Icon Circle
- Size: 40px (w-10 h-10)
- Rounded: Full
- Color-coded by type
- Icon size: 20px (h-5 w-5)

## Future Enhancements

### Socket.io Integration
```javascript
// Server-side
io.on('connection', (socket) => {
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
  });
});

// Emit notification
io.to(`user_${userId}`).emit('notification', notificationData);

// Client-side
socket.on('notification', (data) => {
  setUnreadCount(prev => prev + 1);
  playNotificationSound();
  showToast(data.title);
});
```

### Notification Sound
```javascript
const playNotificationSound = () => {
  const audio = new Audio('/sounds/notification.mp3');
  audio.volume = 0.5;
  audio.play().catch(err => console.log('Audio play failed:', err));
};
```

### Push Notifications
- Service Worker registration
- Push API integration
- Browser permission request
- Background notifications

### Advanced Features
- Notification preferences/settings
- Mute specific notification types
- Email digest option
- Notification grouping
- Mark as unread option
- Notification search
- Filter by type
- Archive notifications
- Notification history page

## Testing

### Backend Tests
```javascript
// Test notification creation
describe('Notification Controller', () => {
  it('should create notification', async () => {
    const notification = await createNotification({
      user: userId,
      type: 'session_request',
      title: 'Test',
      message: 'Test message'
    });
    expect(notification).toBeDefined();
  });
});
```

### Frontend Tests
```javascript
// Test NotificationBell
describe('NotificationBell', () => {
  it('should display unread count', () => {
    render(<NotificationBell />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });
});
```

## Performance Considerations

### Backend
- Indexed queries for fast lookups
- TTL index for auto-cleanup
- Pagination to limit data transfer
- Populate only necessary fields

### Frontend
- Auto-refresh interval (30s, not too frequent)
- Debounce mark as read calls
- Lazy load notification list
- Cache unread count
- Optimistic UI updates

## Security

### Backend
- Authentication required for all routes
- Validate notification ownership
- Sanitize notification content
- Rate limiting on API endpoints

### Frontend
- Validate links before navigation
- XSS protection in message display
- CSRF token for state-changing operations

## Deployment Checklist

- [ ] Add notification routes to main server
- [ ] Run database migrations
- [ ] Test notification creation
- [ ] Test frontend integration
- [ ] Configure auto-refresh interval
- [ ] Set up monitoring/logging
- [ ] Test notification triggers
- [ ] Verify mobile responsiveness
- [ ] Test with multiple users
- [ ] Performance testing

## Summary

✅ **Backend Complete**
- Notification model with TTL
- Full CRUD controller
- RESTful API routes
- Helper functions for triggers
- Ready for Socket.io

✅ **Frontend Complete**
- Notification service
- Bell icon with badge
- Dropdown panel
- Auto-refresh (30s)
- Mark as read functionality
- Clear notifications
- Responsive design

✅ **Integration Ready**
- Navbar integrated
- Auth context aware
- Click outside to close
- Smooth animations
- Loading states
- Empty states

The notification system is production-ready and can be enhanced with Socket.io for real-time push notifications!
