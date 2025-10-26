# Session Booking and Management System Documentation

## Overview
Complete session booking and management system with tabs, modals, notifications, and confirmation dialogs for seamless skill exchange session handling.

## Features Implemented

### 1. Sessions Page (`/sessions`)

#### Tab Navigation
Four main tabs for session organization:

**Upcoming Sessions**
- Shows accepted sessions scheduled for the future
- Displays meeting links when available
- "Join Meeting" button for active sessions
- Cancel option with reason input

**Pending Requests**
- Divided into:
  - **Received**: Requests from others (Accept/Decline actions)
  - **Sent**: Your requests to others (Cancel Request option)
- Shows pending badge count
- Real-time status updates

**Past Sessions**
- Completed sessions history
- "Leave Review" button for unreviewed sessions
- View session details and outcomes

**Cancelled Sessions**
- Shows cancelled/declined sessions
- Displays cancellation reasons
- Historical record keeping

#### Session Cards
Each card displays:
- **Partner Information**
  - Avatar (clickable to profile)
  - Name (clickable link)
  - Role indicator (Teaching you / Learning from you)
- **Skill Badge**
  - Highlighted skill name
  - Category color coding
- **Date & Time**
  - Formatted date (e.g., "Mon, Oct 22, 2024")
  - Time with duration (e.g., "2:00 PM • 60 minutes")
- **Status Badge**
  - Color-coded by status:
    - 🟡 Pending (yellow)
    - 🟢 Accepted (green)
    - 🔵 Completed (blue)
    - 🔴 Cancelled (red)
    - ⚪ Declined (gray)
- **Notes Section**
  - Student's message/questions
  - Special requests
- **Credit Cost**
  - Shows credit amount
  - Deducted on acceptance
- **Meeting Link Indicator**
  - Green badge when link is available
  - Video icon
- **Cancel/Decline Reason**
  - Red badge showing reason
  - Visible for cancelled/declined sessions
- **Action Buttons** (context-dependent)
  - Accept / Decline (pending received)
  - Cancel Request (pending sent)
  - Join Meeting / Cancel (accepted)
  - Leave Review (completed, not reviewed)
- **View Details Link**
  - Opens detailed modal
  - Access to chat (future feature)

#### Filter Panel
- **Search by Skill**: Text input with search icon
- **Filter by Partner**: Name search
- **Reset Button**: Clear all filters
- Real-time filtering

#### Empty States
- Custom messages per tab
- Helpful suggestions
- Icon illustrations

#### Loading States
- Skeleton loaders maintaining layout
- Smooth transitions

### 2. Request Session Modal

#### Trigger Points
- From match cards ("Connect" button)
- From user profiles ("Request Session" button)
- From skill detail pages

#### Form Fields

**Select Skill** (Required)
- Dropdown of teacher's offered skills
- Shows skill level (Beginner/Intermediate/Advanced/Expert)
- Displays skill description below

**Date and Time** (Required)
- DateTime picker
- Minimum: 2 hours from now
- Real-time availability checking
- Visual feedback (spinner/error)
- Validates against teacher's availability

**Duration** (Required)
- Three options with credit costs:
  - 30 minutes (0.5 credits)
  - 1 hour (1 credit)
  - 2 hours (2 credits)
- Button-based selection
- Active state highlighting

**Message/Notes** (Optional)
- Textarea for specific topics
- Questions or special requests
- Character limit display

#### Features
- **Teacher Profile Header**
  - Avatar and name
  - Rating display
  - Gradient background

- **Availability Validation**
  - Checks teacher's schedule
  - Shows error if unavailable
  - Prevents double-booking

- **Credit Cost Summary**
  - Large display of total credits
  - Coin icon
  - Explanation text

- **Form Validation**
  - Required field checking
  - Availability verification
  - Error messages

- **Loading States**
  - Spinner during submission
  - Disabled state
  - "Sending..." text

### 3. Session Details Modal

#### Header Section
- Gradient background
- Partner avatar and name
- Skill being taught/learned
- Clickable profile link

#### Information Display
- **Date Card**: Full date formatting
- **Time & Duration Card**: Time with duration
- **Notes Section**: Student's message
- **Meeting Link**: 
  - Clickable link
  - Opens in new tab
  - Green highlighted box

#### Actions Available

**Reschedule Option**
- Button to show reschedule form
- DateTime picker for new time
- Confirm/Cancel buttons
- Updates all parties

**Cancel Session**
- Red button with warning
- Opens confirmation dialog
- Reason input (optional)
- Notifies partner

**Messages Section** (Future Feature)
- Placeholder for chat
- Coming soon indicator

### 4. Notification System

#### NotificationProvider
- Context-based notification system
- Global access via `useNotification()` hook
- Auto-dismiss after 5 seconds (configurable)
- Stacked notifications (top-right corner)

#### Notification Types
1. **Success** (Green)
   - Session accepted
   - Request sent
   - Profile updated

2. **Error** (Red)
   - Failed requests
   - Validation errors
   - API errors

3. **Warning** (Yellow)
   - Caution messages
   - Confirmations needed

4. **Info** (Blue)
   - General information
   - Feature updates

5. **Reminder** (Purple)
   - Session starting soon (15 min)
   - Upcoming deadlines

#### Usage
```javascript
const notify = useNotification();

notify.success('Session request sent!');
notify.error('Failed to cancel session');
notify.reminder('Session starts in 15 minutes!');
```

#### Features
- **Auto-dismiss**: Configurable duration
- **Manual close**: X button
- **Action buttons**: Optional CTA
- **Slide-in animation**: From right
- **Icon indicators**: Type-specific icons
- **Stacking**: Multiple notifications

### 5. Confirmation Dialogs

#### ConfirmDialog Component
Reusable confirmation modal for destructive actions.

#### Types
- **Danger** (Red): Cancel, Delete
- **Warning** (Yellow): Caution actions
- **Info** (Blue): General confirmations

#### Features
- **Title & Message**: Clear explanation
- **Optional Reason Input**: Textarea for cancellation reason
- **Customizable Buttons**: Text and colors
- **Backdrop Click**: Close on outside click
- **Icon Display**: Warning triangle
- **Animations**: Scale-in entrance

#### Use Cases
- Accept session request
- Decline session request
- Cancel session (with reason)
- Cancel request
- Delete actions

### 6. Components Created

#### `SessionCard.jsx`
- Comprehensive session display
- Status-based action buttons
- Formatted dates and times
- Clickable elements
- Hover effects

#### `RequestSessionModal.jsx`
- Full booking form
- Availability checking
- Credit calculation
- Form validation
- Teacher info display

#### `SessionDetailsModal.jsx`
- Detailed session view
- Reschedule functionality
- Meeting link access
- Cancel option
- Future: Chat integration

#### `NotificationToast.jsx`
- Individual notification display
- Type-based styling
- Auto-dismiss timer
- Close button
- Action button support

#### `NotificationContainer.jsx`
- Provider component
- Notification management
- Context API
- Helper methods

#### `ConfirmDialog.jsx`
- Reusable confirmation modal
- Type-based styling
- Reason input option
- Customizable text

### 7. Services

#### `sessionService.js`
Complete API integration with 15 methods:

**Session Retrieval**
- `getSessions(params)` - Get all with filters
- `getUpcomingSessions()` - Future sessions
- `getPendingRequests()` - Sent and received
- `getPastSessions()` - History
- `getCancelledSessions()` - Cancelled list
- `getSessionById(id)` - Single session

**Session Actions**
- `requestSession(data)` - Create new request
- `acceptSession(id)` - Accept request
- `declineSession(id, reason)` - Decline with reason
- `cancelSession(id, reason)` - Cancel with reason
- `rescheduleSession(id, dateTime)` - Change time
- `completeSession(id)` - Mark complete

**Additional Features**
- `leaveReview(id, data)` - Post-session review
- `getSessionMessages(id)` - Chat messages
- `sendMessage(id, message)` - Send chat
- `getCalendarEvents(start, end)` - Calendar data
- `checkAvailability(teacherId, dateTime, duration)` - Validate slot

## Routes

```javascript
/sessions    // Protected route - Main sessions page
```

## Usage Examples

### Navigate to Sessions
```jsx
import { Link } from 'react-router-dom';

<Link to="/sessions">My Sessions</Link>
```

### Use Notification System
```jsx
import { useNotification } from '../components/NotificationContainer';

const MyComponent = () => {
  const notify = useNotification();

  const handleAction = () => {
    notify.success('Action completed!');
    // or
    notify.error('Something went wrong');
    // or
    notify.custom({
      type: 'reminder',
      title: 'Session Starting Soon',
      message: 'Your session starts in 15 minutes',
      action: {
        label: 'Join Now',
        onClick: () => window.open(meetingLink)
      }
    });
  };
};
```

### Use Confirmation Dialog
```jsx
import ConfirmDialog from '../components/ConfirmDialog';

const [showConfirm, setShowConfirm] = useState(false);
const [reason, setReason] = useState('');

<ConfirmDialog
  isOpen={showConfirm}
  onClose={() => setShowConfirm(false)}
  onConfirm={handleConfirm}
  title="Cancel Session"
  message="Are you sure you want to cancel this session?"
  confirmText="Yes, Cancel"
  cancelText="No, Keep It"
  type="danger"
  showReasonInput={true}
  reason={reason}
  onReasonChange={setReason}
/>
```

### Request Session
```jsx
import RequestSessionModal from '../components/RequestSessionModal';

const [showModal, setShowModal] = useState(false);

<RequestSessionModal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  teacher={teacherData}
  onSuccess={() => {
    loadSessions();
    notify.success('Request sent!');
  }}
/>
```

## Data Structures

### Session Object
```javascript
{
  _id: string,
  teacher: {
    _id: string,
    name: string,
    avatar: string
  },
  student: {
    _id: string,
    name: string,
    avatar: string
  },
  partner: {              // Opposite party
    _id: string,
    name: string,
    avatar: string
  },
  skill: string,
  skillId: string,
  dateTime: Date,
  duration: number,       // minutes
  status: 'pending' | 'accepted' | 'completed' | 'cancelled' | 'declined',
  type: 'sent' | 'received',  // For pending requests
  isTeacher: boolean,     // Current user's role
  notes: string,
  creditCost: number,
  meetingLink: string,
  cancelReason: string,
  reviewed: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Notification Object
```javascript
{
  id: number,            // Auto-generated
  type: 'success' | 'error' | 'warning' | 'info' | 'reminder',
  title: string,
  message: string,
  duration: number,      // milliseconds, default 5000
  autoClose: boolean,    // default true
  action: {
    label: string,
    onClick: function
  }
}
```

## Backend API Requirements

```
GET    /api/sessions                    - Get all sessions with filters
GET    /api/sessions/upcoming           - Get upcoming sessions
GET    /api/sessions/pending            - Get pending requests
GET    /api/sessions/past               - Get past sessions
GET    /api/sessions/cancelled          - Get cancelled sessions
GET    /api/sessions/:id                - Get session by ID
POST   /api/sessions/request            - Request new session
PUT    /api/sessions/:id/accept         - Accept request
PUT    /api/sessions/:id/decline        - Decline request
PUT    /api/sessions/:id/cancel         - Cancel session
PUT    /api/sessions/:id/reschedule     - Reschedule session
PUT    /api/sessions/:id/complete       - Mark complete
POST   /api/sessions/:id/review         - Leave review
GET    /api/sessions/:id/messages       - Get chat messages
POST   /api/sessions/:id/messages       - Send message
GET    /api/sessions/calendar           - Get calendar events
POST   /api/sessions/check-availability - Check teacher availability
```

## Key Features Summary

✅ **Tab-Based Navigation**
- 4 organized tabs
- Badge counts
- Smooth transitions

✅ **Comprehensive Session Cards**
- All relevant information
- Status-based actions
- Visual indicators
- Hover effects

✅ **Smart Request Modal**
- Availability checking
- Credit calculation
- Form validation
- Teacher info

✅ **Detailed Session View**
- Full information
- Reschedule option
- Meeting links
- Future: Chat

✅ **Notification System**
- 5 notification types
- Auto-dismiss
- Action buttons
- Stacked display

✅ **Confirmation Dialogs**
- Reusable component
- Reason input
- Type-based styling
- Smooth animations

✅ **Filter & Search**
- Real-time filtering
- Multiple criteria
- Reset option

✅ **Loading & Empty States**
- Skeleton loaders
- Helpful messages
- Icon illustrations

✅ **Responsive Design**
- Mobile-friendly
- Adaptive layouts
- Touch-optimized

## Styling & Animations

### Colors
- Success: Green 50/500
- Error: Red 50/500
- Warning: Yellow 50/500
- Info: Blue 50/500
- Reminder: Purple 50/500

### Animations
- **Scale-in**: Modal entrance (0.3s)
- **Slide-in-right**: Notifications (0.3s)
- **Slide-up**: General modals (0.8s)
- **Fade-in**: Content loading (0.6s)

### Status Badge Colors
- Pending: Yellow
- Accepted: Green
- Completed: Blue
- Cancelled: Red
- Declined: Gray

## Future Enhancements

- Real-time chat integration
- Video call integration (Zoom/Google Meet)
- Calendar sync (Google Calendar, Outlook)
- Recurring sessions
- Session templates
- Bulk actions
- Advanced filtering (date range, status)
- Export session history
- Session analytics
- Rating system improvements
- Automated reminders (15 min, 1 hour, 1 day)
- Session notes/attachments
- Screen sharing capabilities
- Recording options
- Attendance tracking
