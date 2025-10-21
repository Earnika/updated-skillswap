# Session Booking & Management API

Complete session lifecycle management with credit handling, availability validation, and notifications.

Base URL: `http://localhost:5000/api/sessions`

---

## Features

✅ **Session Request & Booking**
- Learner requests session from teacher
- Credit validation before booking
- Availability conflict detection
- Skill verification

✅ **Session Lifecycle**
- Pending → Accepted → Completed
- Decline with reason
- Cancel with refund policy (>24hrs)

✅ **Credit Management**
- Deduct credits on acceptance
- Refund on cancellation (>24hrs notice)
- Award credits to teacher on completion

✅ **Business Logic**
- Double-booking prevention
- 24-hour cancellation policy
- Meeting link generation
- Email notifications

---

## Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/request` | Create session request |
| PUT | `/:sessionId/accept` | Teacher accepts session |
| PUT | `/:sessionId/decline` | Teacher declines session |
| PUT | `/:sessionId/cancel` | Cancel session (either party) |
| PUT | `/:sessionId/complete` | Mark session as completed |
| GET | `/my-sessions` | Get all user sessions (filtered) |
| GET | `/:sessionId` | Get session details |

**All endpoints require authentication** (JWT token)

---

## 1. Create Session Request

**POST** `/api/sessions/request`

Learner requests a session with a teacher.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "teacherId": "507f1f77bcf86cd799439011",
  "skill": "React",
  "scheduledDate": "2025-10-25T14:00:00.000Z",
  "duration": 60,
  "notes": "I want to learn React hooks and state management",
  "creditsUsed": 1
}
```

**Validation:**
- `teacherId`: Required, valid MongoDB ObjectId
- `skill`: Required, 2-100 characters
- `scheduledDate`: Required, ISO 8601 format, must be in future
- `duration`: Required, 15-240 minutes
- `notes`: Optional, max 1000 characters
- `creditsUsed`: Optional, 1-10 (default: 1)

**Business Rules:**
1. Learner must have sufficient credits
2. Teacher must offer the requested skill
3. No scheduling conflicts with teacher's existing sessions
4. Cannot create session with yourself

**Success Response (201):**
```json
{
  "success": true,
  "message": "Session request created successfully",
  "data": {
    "session": {
      "_id": "507f1f77bcf86cd799439020",
      "teacher": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "avatar": "https://example.com/avatar.jpg"
      },
      "learner": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "John Doe",
        "email": "john@example.com",
        "avatar": "https://example.com/avatar2.jpg"
      },
      "skill": "React",
      "scheduledDate": "2025-10-25T14:00:00.000Z",
      "duration": 60,
      "status": "pending",
      "creditsUsed": 1,
      "notes": "I want to learn React hooks",
      "createdAt": "2025-10-20T10:00:00.000Z"
    }
  }
}
```

**Error Responses:**

**400 - Insufficient Credits:**
```json
{
  "success": false,
  "message": "Insufficient credits. You have 2 credits, but need 3",
  "currentCredits": 2,
  "required": 3
}
```

**400 - Skill Not Offered:**
```json
{
  "success": false,
  "message": "Teacher does not offer the skill: React"
}
```

**409 - Scheduling Conflict:**
```json
{
  "success": false,
  "message": "Teacher has a conflicting session at this time",
  "conflictingSession": {
    "scheduledDate": "2025-10-25T13:30:00.000Z",
    "duration": 90
  }
}
```

---

## 2. Accept Session

**PUT** `/api/sessions/:sessionId/accept`

Teacher accepts a pending session request.

**Headers:**
```
Authorization: Bearer <token>
```

**Parameters:**
- `sessionId`: MongoDB ObjectId of the session

**Actions:**
1. Verify teacher authorization
2. Check session is pending
3. Verify learner still has credits
4. Deduct credits from learner
5. Generate meeting link
6. Update status to "accepted"
7. Send notification to learner

**Success Response (200):**
```json
{
  "success": true,
  "message": "Session accepted successfully",
  "data": {
    "session": {
      "_id": "507f1f77bcf86cd799439020",
      "status": "accepted",
      "meetingLink": "https://meet.skillswap.com/abc123def4",
      "teacher": { ... },
      "learner": { ... },
      "skill": "React",
      "scheduledDate": "2025-10-25T14:00:00.000Z",
      "duration": 60,
      "creditsUsed": 1
    },
    "learnerCreditsRemaining": 4
  }
}
```

**Error Responses:**

**403 - Not Authorized:**
```json
{
  "success": false,
  "message": "Only the teacher can accept this session"
}
```

**400 - Invalid Status:**
```json
{
  "success": false,
  "message": "Cannot accept session with status: completed"
}
```

---

## 3. Decline Session

**PUT** `/api/sessions/:sessionId/decline`

Teacher declines a pending session request.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "reason": "I'm not available at that time. Please suggest another slot."
}
```

**Validation:**
- `reason`: Optional, max 500 characters

**Success Response (200):**
```json
{
  "success": true,
  "message": "Session declined successfully",
  "data": {
    "session": {
      "_id": "507f1f77bcf86cd799439020",
      "status": "cancelled",
      "notes": "Declined by teacher. Reason: I'm not available at that time.",
      "teacher": { ... },
      "learner": { ... }
    }
  }
}
```

**Notes:**
- No credits are deducted (session was never accepted)
- Learner receives email notification with reason

---

## 4. Cancel Session

**PUT** `/api/sessions/:sessionId/cancel`

Either party (teacher or learner) can cancel a session.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "reason": "Emergency came up, need to reschedule"
}
```

**Cancellation Policy:**
- **>24 hours notice**: Full credit refund to learner
- **<24 hours notice**: No refund

**Success Response (200):**
```json
{
  "success": true,
  "message": "Session cancelled successfully",
  "data": {
    "session": {
      "_id": "507f1f77bcf86cd799439020",
      "status": "cancelled",
      "notes": "Cancelled by John Doe. Reason: Emergency came up",
      "teacher": { ... },
      "learner": { ... }
    },
    "creditsRefunded": 1,
    "refundReason": "Cancelled more than 24 hours in advance"
  }
}
```

**No Refund Example:**
```json
{
  "success": true,
  "message": "Session cancelled successfully",
  "data": {
    "session": { ... },
    "creditsRefunded": 0,
    "refundReason": "No refund (less than 24 hours notice)"
  }
}
```

**Error Responses:**

**400 - Already Cancelled:**
```json
{
  "success": false,
  "message": "Session is already cancelled"
}
```

**400 - Cannot Cancel Completed:**
```json
{
  "success": false,
  "message": "Cannot cancel a completed session"
}
```

---

## 5. Complete Session

**PUT** `/api/sessions/:sessionId/complete`

Mark a session as completed (either party can mark).

**Headers:**
```
Authorization: Bearer <token>
```

**Business Rules:**
1. Session must be in "accepted" status
2. Session date must have passed
3. Credits awarded to teacher upon completion

**Success Response (200):**
```json
{
  "success": true,
  "message": "Session marked as completed",
  "data": {
    "session": {
      "_id": "507f1f77bcf86cd799439020",
      "status": "completed",
      "teacher": { ... },
      "learner": { ... },
      "skill": "React",
      "scheduledDate": "2025-10-25T14:00:00.000Z",
      "duration": 60
    },
    "teacherCreditsEarned": 1
  }
}
```

**Error Responses:**

**400 - Invalid Status:**
```json
{
  "success": false,
  "message": "Cannot complete session with status: pending"
}
```

**400 - Future Session:**
```json
{
  "success": false,
  "message": "Cannot complete a session that hasn't occurred yet"
}
```

---

## 6. Get My Sessions

**GET** `/api/sessions/my-sessions`

Get all sessions for the current user with optional filters.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status`: Filter by status (`pending`, `accepted`, `completed`, `cancelled`)
- `startDate`: Filter sessions after this date (ISO 8601)
- `endDate`: Filter sessions before this date (ISO 8601)
- `type`: Filter by type (`upcoming`, `past`, `all`)

**Examples:**
```
GET /api/sessions/my-sessions?type=upcoming
GET /api/sessions/my-sessions?status=pending
GET /api/sessions/my-sessions?startDate=2025-10-01&endDate=2025-10-31
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 15,
  "data": {
    "sessions": [
      {
        "_id": "507f1f77bcf86cd799439020",
        "teacher": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "Jane Smith",
          "avatar": "https://example.com/avatar.jpg",
          "rating": 4.8
        },
        "learner": {
          "_id": "507f1f77bcf86cd799439012",
          "name": "John Doe",
          "avatar": "https://example.com/avatar2.jpg",
          "rating": 4.5
        },
        "skill": "React",
        "scheduledDate": "2025-10-25T14:00:00.000Z",
        "duration": 60,
        "status": "accepted",
        "meetingLink": "https://meet.skillswap.com/abc123",
        "creditsUsed": 1
      }
    ],
    "categorized": {
      "upcoming": [ /* accepted sessions in future */ ],
      "past": [ /* completed/cancelled sessions */ ],
      "pending": [ /* pending requests */ ]
    }
  }
}
```

---

## 7. Get Session Details

**GET** `/api/sessions/:sessionId`

Get detailed information about a specific session.

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "session": {
      "_id": "507f1f77bcf86cd799439020",
      "teacher": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "avatar": "https://example.com/avatar.jpg",
        "bio": "React expert with 5+ years experience",
        "rating": 4.8,
        "totalReviews": 25,
        "skillsOffered": [
          {
            "name": "React",
            "category": "Frontend",
            "experienceLevel": "expert"
          }
        ]
      },
      "learner": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "John Doe",
        "email": "john@example.com",
        "avatar": "https://example.com/avatar2.jpg",
        "bio": "Learning web development",
        "rating": 4.5,
        "totalReviews": 10
      },
      "skill": "React",
      "scheduledDate": "2025-10-25T14:00:00.000Z",
      "duration": 60,
      "status": "accepted",
      "meetingLink": "https://meet.skillswap.com/abc123",
      "notes": "I want to learn React hooks",
      "creditsUsed": 1,
      "createdAt": "2025-10-20T10:00:00.000Z",
      "isTeacher": false,
      "isLearner": true,
      "canCancel": true,
      "isUpcoming": true
    }
  }
}
```

**Helper Flags:**
- `isTeacher`: Current user is the teacher
- `isLearner`: Current user is the learner
- `canCancel`: Session can be cancelled (>24hrs notice)
- `isUpcoming`: Session is in the future and accepted

---

## Session Status Flow

```
[Learner Requests] → pending
                      ↓
        [Teacher Accepts] → accepted → [Session Occurs] → completed
                      ↓                        ↓
        [Teacher Declines] → cancelled   [Either Cancels] → cancelled
```

---

## Credit Flow

### Session Request
```
Learner: No change (credits not deducted yet)
Teacher: No change
```

### Session Accepted
```
Learner: -1 credit (deducted)
Teacher: No change
```

### Session Completed
```
Learner: No change
Teacher: +1 credit (earned)
```

### Session Cancelled (>24hrs)
```
Learner: +1 credit (refunded if already deducted)
Teacher: No change
```

### Session Cancelled (<24hrs)
```
Learner: No refund
Teacher: No change
```

---

## Testing with cURL

### Create Session Request
```bash
curl -X POST http://localhost:5000/api/sessions/request \
  -H "Authorization: Bearer LEARNER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "teacherId": "507f1f77bcf86cd799439011",
    "skill": "React",
    "scheduledDate": "2025-10-25T14:00:00.000Z",
    "duration": 60,
    "notes": "Want to learn hooks"
  }'
```

### Accept Session
```bash
curl -X PUT http://localhost:5000/api/sessions/SESSION_ID/accept \
  -H "Authorization: Bearer TEACHER_TOKEN"
```

### Decline Session
```bash
curl -X PUT http://localhost:5000/api/sessions/SESSION_ID/decline \
  -H "Authorization: Bearer TEACHER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Not available at that time"}'
```

### Cancel Session
```bash
curl -X PUT http://localhost:5000/api/sessions/SESSION_ID/cancel \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Emergency came up"}'
```

### Complete Session
```bash
curl -X PUT http://localhost:5000/api/sessions/SESSION_ID/complete \
  -H "Authorization: Bearer TOKEN"
```

### Get My Sessions
```bash
curl -X GET "http://localhost:5000/api/sessions/my-sessions?type=upcoming" \
  -H "Authorization: Bearer TOKEN"
```

### Get Session Details
```bash
curl -X GET http://localhost:5000/api/sessions/SESSION_ID \
  -H "Authorization: Bearer TOKEN"
```

---

## Frontend Integration Example

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
});

// Create session request
const requestSession = async (teacherId, skill, date, duration) => {
  try {
    const response = await api.post('/sessions/request', {
      teacherId,
      skill,
      scheduledDate: date,
      duration,
      notes: 'Looking forward to learning!'
    });
    
    console.log('Session requested:', response.data.data.session);
    return response.data.data.session;
  } catch (error) {
    if (error.response.status === 400) {
      alert(error.response.data.message); // Show error to user
    }
  }
};

// Accept session (teacher)
const acceptSession = async (sessionId) => {
  const response = await api.put(`/sessions/${sessionId}/accept`);
  console.log('Meeting link:', response.data.data.session.meetingLink);
  return response.data.data.session;
};

// Get upcoming sessions
const getUpcomingSessions = async () => {
  const response = await api.get('/sessions/my-sessions?type=upcoming');
  return response.data.data.categorized.upcoming;
};

// Cancel session
const cancelSession = async (sessionId, reason) => {
  const response = await api.put(`/sessions/${sessionId}/cancel`, { reason });
  console.log('Credits refunded:', response.data.data.creditsRefunded);
  return response.data;
};
```

---

## Email Notifications

The system sends email notifications for:
- ✅ Session request (to teacher)
- ✅ Session accepted (to learner)
- ✅ Session declined (to learner)
- ✅ Session cancelled (to other party)
- ✅ Session completed (to both)
- ✅ Session reminder (24hrs before)

**Note:** Current implementation logs to console. Integrate with nodemailer for production.

---

## Meeting Links

**Current Implementation:**
- Generates placeholder links: `https://meet.skillswap.com/{sessionId}`

**Production Integration:**
- **Zoom API**: Create Zoom meetings programmatically
- **Google Meet**: Use Google Calendar API
- **Microsoft Teams**: Teams API integration

---

## Best Practices

### For Learners
1. Check teacher availability before requesting
2. Provide clear notes about learning goals
3. Cancel with >24hrs notice for refund
4. Mark sessions as completed after they occur
5. Leave reviews for teachers

### For Teachers
1. Accept/decline requests promptly
2. Provide reason when declining
3. Set availability to prevent conflicts
4. Join sessions on time
5. Mark sessions as completed

### For Developers
1. Validate credits before all operations
2. Check for scheduling conflicts
3. Send notifications asynchronously
4. Log all credit transactions
5. Handle timezone conversions properly
6. Implement retry logic for failed emails
7. Add session reminders (cron job)

---

## Error Status Codes

- **400**: Bad Request (validation, insufficient credits, conflicts)
- **401**: Unauthorized (missing/invalid token)
- **403**: Forbidden (not authorized for this session)
- **404**: Not Found (session or user not found)
- **409**: Conflict (scheduling conflict)
- **500**: Internal Server Error

---

## Future Enhancements

- [ ] Recurring sessions
- [ ] Session templates
- [ ] Group sessions (3+ participants)
- [ ] Session recordings
- [ ] Automated reminders (24hrs, 1hr before)
- [ ] Calendar integration (Google, Outlook)
- [ ] Payment integration (paid sessions)
- [ ] Session ratings/feedback
- [ ] Waitlist for popular teachers
- [ ] Rescheduling functionality
