# Intelligent Skill Matching API

Advanced matching algorithm that finds compatible users based on skills, experience, location, and availability.

Base URL: `http://localhost:5000/api/matches`

---

## Matching Algorithm

The system calculates a **match score (0-100)** based on four weighted factors:

### 1. Skill Overlap (40%)
- **Bidirectional Match**: User A teaches what User B wants AND User B teaches what User A wants → Full 40 points
- **One-way Match**: Only one direction matches → Up to 24 points (60% of max)
- **No Match**: No skill alignment → 0 points

### 2. Experience Level Compatibility (30%)
- Teacher's experience level should be ≥ learner's desired level
- Perfect compatibility across all matched skills → 30 points
- Partial compatibility → Proportional points

### 3. Location Proximity (15%)
- **Same location** (exact match) → 15 points
- **Partial match** (same city/state) → Proportional points
- **Different locations** → 0 points

### 4. Availability Overlap (15%)
- More overlapping days → Higher score
- 7 days overlap → 15 points
- Proportional for fewer days

---

## Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/recommendations` | Get top 10 match recommendations |
| GET | `/connected` | Get all connected matches |
| GET | `/score/:userId` | Calculate match score with specific user |
| POST | `/save` | Save a match to database |
| POST | `/connect/:matchId` | Connect with a matched user |
| DELETE | `/dismiss/:matchId` | Dismiss a match suggestion |

**All endpoints require authentication** (JWT token)

---

## 1. Get Match Recommendations

**GET** `/api/matches/recommendations`

Get top 10 recommended matches for the current user, sorted by match score.

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "cached": false,
  "count": 10,
  "data": {
    "matches": [
      {
        "matchId": "507f1f77bcf86cd799439011",
        "matchScore": 85,
        "breakdown": {
          "skillOverlap": 40,
          "experienceCompatibility": 30,
          "locationProximity": 15,
          "availabilityOverlap": 0
        },
        "details": {
          "isBidirectional": true,
          "matchedSkills": ["React", "Node.js"],
          "user1CanTeach": ["React"],
          "user2CanTeach": ["Node.js"],
          "sameLocation": true,
          "overlappingDays": []
        },
        "status": "suggested",
        "user": {
          "id": "507f1f77bcf86cd799439012",
          "name": "Jane Smith",
          "email": "jane@example.com",
          "avatar": "https://example.com/avatar.jpg",
          "bio": "Backend developer learning React",
          "location": "San Francisco, CA",
          "rating": 4.8,
          "totalReviews": 25,
          "skillsOffered": [
            {
              "name": "Node.js",
              "category": "Backend",
              "experienceLevel": "expert",
              "description": "8 years experience"
            }
          ],
          "skillsWanted": [
            {
              "name": "React",
              "category": "Frontend",
              "desiredLevel": "intermediate"
            }
          ],
          "availability": [
            {
              "day": "monday",
              "timeSlots": ["10:00-12:00"]
            }
          ]
        }
      }
    ]
  }
}
```

**Notes:**
- Results are cached for 5 minutes to reduce database queries
- `cached: true` indicates results came from cache
- Matches are sorted by `matchScore` (descending)
- Only users with score > 0 are included
- `status` can be: `new`, `suggested`, `connected`, `inactive`

---

## 2. Get Connected Matches

**GET** `/api/matches/connected`

Get all matches where status is "connected" (users you've connected with).

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 3,
  "data": {
    "matches": [
      {
        "matchId": "507f1f77bcf86cd799439011",
        "matchScore": 85,
        "commonSkills": ["React", "Node.js"],
        "status": "connected",
        "connectedAt": "2025-10-20T16:30:00.000Z",
        "user": {
          "id": "507f1f77bcf86cd799439012",
          "name": "Jane Smith",
          "email": "jane@example.com",
          "avatar": "https://example.com/avatar.jpg",
          "bio": "Backend developer",
          "location": "San Francisco, CA",
          "rating": 4.8,
          "totalReviews": 25,
          "skillsOffered": [...],
          "skillsWanted": [...]
        }
      }
    ]
  }
}
```

**Notes:**
- Sorted by `connectedAt` (most recent first)
- Shows the "other" user in each match
- Use this to display your network/connections

---

## 3. Calculate Match Score

**GET** `/api/matches/score/:userId`

Calculate match score between current user and a specific user.

**Headers:**
```
Authorization: Bearer <token>
```

**Parameters:**
- `userId`: MongoDB ObjectId of the other user

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "matchScore": 75,
    "breakdown": {
      "skillOverlap": 32,
      "experienceCompatibility": 25,
      "locationProximity": 10,
      "availabilityOverlap": 8
    },
    "details": {
      "isBidirectional": true,
      "matchedSkills": ["React", "Python"],
      "user1CanTeach": ["React"],
      "user2CanTeach": ["Python"],
      "sameLocation": false,
      "overlappingDays": ["monday", "wednesday"]
    },
    "otherUser": {
      "id": "507f1f77bcf86cd799439012",
      "name": "Jane Smith",
      "avatar": "https://example.com/avatar.jpg"
    }
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Cannot calculate match score with yourself"
}
```

---

## 4. Save Match

**POST** `/api/matches/save`

Save a match suggestion to the database.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "otherUserId": "507f1f77bcf86cd799439012",
  "matchScore": 85,
  "commonSkills": ["React", "Node.js"]
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Match saved successfully",
  "data": {
    "match": {
      "_id": "507f1f77bcf86cd799439011",
      "user1": "507f1f77bcf86cd799439010",
      "user2": "507f1f77bcf86cd799439012",
      "matchScore": 85,
      "commonSkills": ["React", "Node.js"],
      "status": "suggested",
      "createdAt": "2025-10-20T16:30:00.000Z"
    }
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Other user not found"
}
```

**Notes:**
- Uses `Match.findOrCreate()` to prevent duplicates
- Automatically orders user IDs to prevent A-B vs B-A duplicates

---

## 5. Connect with Match

**POST** `/api/matches/connect/:matchId`

Accept a match suggestion and connect with the user.

**Headers:**
```
Authorization: Bearer <token>
```

**Parameters:**
- `matchId`: MongoDB ObjectId of the match

**Success Response (200):**
```json
{
  "success": true,
  "message": "Successfully connected with user",
  "data": {
    "match": {
      "_id": "507f1f77bcf86cd799439011",
      "user1": {
        "_id": "507f1f77bcf86cd799439010",
        "name": "John Doe",
        "email": "john@example.com",
        "avatar": "https://example.com/avatar1.jpg"
      },
      "user2": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "avatar": "https://example.com/avatar2.jpg"
      },
      "matchScore": 85,
      "commonSkills": ["React", "Node.js"],
      "status": "connected",
      "updatedAt": "2025-10-20T16:35:00.000Z"
    }
  }
}
```

**Error Response (403):**
```json
{
  "success": false,
  "message": "You are not authorized to update this match"
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Match not found"
}
```

**Notes:**
- Updates match status from `suggested` to `connected`
- Invalidates cache for both users
- Only users involved in the match can connect

---

## 6. Dismiss Match

**DELETE** `/api/matches/dismiss/:matchId`

Dismiss a match suggestion (mark as inactive).

**Headers:**
```
Authorization: Bearer <token>
```

**Parameters:**
- `matchId`: MongoDB ObjectId of the match

**Success Response (200):**
```json
{
  "success": true,
  "message": "Match dismissed successfully",
  "data": {
    "matchId": "507f1f77bcf86cd799439011"
  }
}
```

**Error Response (403):**
```json
{
  "success": false,
  "message": "You are not authorized to dismiss this match"
}
```

**Notes:**
- Updates match status to `inactive`
- Dismissed matches won't appear in recommendations
- Invalidates cache for the user

---

## Match Score Examples

### Perfect Match (100 points)
```
User A:
- Offers: React (expert)
- Wants: Python (intermediate)
- Location: San Francisco, CA
- Availability: Mon, Wed, Fri

User B:
- Offers: Python (expert)
- Wants: React (intermediate)
- Location: San Francisco, CA
- Availability: Mon, Wed, Fri

Score Breakdown:
- Skill Overlap: 40 (bidirectional)
- Experience: 30 (perfect compatibility)
- Location: 15 (same city)
- Availability: 15 (all days overlap)
Total: 100
```

### Good Match (70 points)
```
User A:
- Offers: JavaScript (advanced)
- Wants: Python (beginner)
- Location: San Francisco, CA
- Availability: Mon, Wed

User B:
- Offers: Python (intermediate)
- Wants: JavaScript (intermediate)
- Location: Oakland, CA
- Availability: Mon, Tue, Wed

Score Breakdown:
- Skill Overlap: 40 (bidirectional)
- Experience: 20 (partial compatibility)
- Location: 5 (nearby cities)
- Availability: 5 (2 days overlap)
Total: 70
```

### Partial Match (40 points)
```
User A:
- Offers: React (expert)
- Wants: Python (intermediate)
- Location: San Francisco, CA
- Availability: Mon, Wed

User B:
- Offers: Vue.js (advanced)
- Wants: React (beginner)
- Location: New York, NY
- Availability: Thu, Fri

Score Breakdown:
- Skill Overlap: 24 (one-way only)
- Experience: 16 (good compatibility)
- Location: 0 (different cities)
- Availability: 0 (no overlap)
Total: 40
```

---

## Caching System

The matching system implements in-memory caching to improve performance:

- **Cache Duration**: 5 minutes
- **Cache Key**: `matches_{userId}`
- **Invalidation**: Automatic on connect/dismiss actions
- **Benefits**: Reduces database queries, faster response times

**Cache Indicators:**
```json
{
  "cached": true,  // Results from cache
  "cached": false  // Fresh calculation
}
```

---

## Testing with cURL

### Get Recommendations
```bash
curl -X GET http://localhost:5000/api/matches/recommendations \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Connected Matches
```bash
curl -X GET http://localhost:5000/api/matches/connected \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Calculate Match Score
```bash
curl -X GET http://localhost:5000/api/matches/score/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Save Match
```bash
curl -X POST http://localhost:5000/api/matches/save \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "otherUserId": "507f1f77bcf86cd799439012",
    "matchScore": 85,
    "commonSkills": ["React", "Node.js"]
  }'
```

### Connect with Match
```bash
curl -X POST http://localhost:5000/api/matches/connect/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Dismiss Match
```bash
curl -X DELETE http://localhost:5000/api/matches/dismiss/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Frontend Integration Example

```javascript
import axios from 'axios';

// Configure axios with auth token
const api = axios.create({
  baseURL: '/api',
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
});

// Get match recommendations
const getMatches = async () => {
  const response = await api.get('/matches/recommendations');
  console.log('Matches:', response.data.data.matches);
  console.log('From cache:', response.data.cached);
};

// Connect with a match
const connectWithUser = async (matchId) => {
  const response = await api.post(`/matches/connect/${matchId}`);
  console.log('Connected:', response.data.message);
};

// Dismiss a match
const dismissMatch = async (matchId) => {
  const response = await api.delete(`/matches/dismiss/${matchId}`);
  console.log('Dismissed:', response.data.message);
};

// Get connected users
const getConnections = async () => {
  const response = await api.get('/matches/connected');
  console.log('Connections:', response.data.data.matches);
};

// Calculate score with specific user
const checkCompatibility = async (userId) => {
  const response = await api.get(`/matches/score/${userId}`);
  console.log('Match score:', response.data.data.matchScore);
  console.log('Breakdown:', response.data.data.breakdown);
};
```

---

## Best Practices

1. **Cache Awareness**: Check `cached` flag to show freshness indicator
2. **Score Thresholds**: Consider matches with score ≥ 40 as viable
3. **Bidirectional Priority**: Highlight bidirectional matches (best fit)
4. **Refresh Matches**: Prompt users to update skills/availability for better matches
5. **Match Explanation**: Show breakdown to users (why they matched)
6. **Progressive Disclosure**: Show top 3-5 matches initially, "load more" for rest
7. **Real-time Updates**: Invalidate cache when user updates profile
8. **Match Quality Labels**:
   - 80-100: "Excellent Match"
   - 60-79: "Good Match"
   - 40-59: "Fair Match"
   - <40: Don't show or label "Low Match"

---

## Error Status Codes

- **400**: Bad Request (invalid user ID, missing fields)
- **401**: Unauthorized (missing/invalid token)
- **403**: Forbidden (not authorized to update match)
- **404**: Not Found (match or user not found)
- **500**: Internal Server Error

---

## Performance Considerations

1. **Caching**: 5-minute cache reduces repeated calculations
2. **Limit Results**: Top 10 matches only (configurable)
3. **Indexed Queries**: User model has indexes on skills, location
4. **Lazy Loading**: Calculate scores on-demand, not pre-computed
5. **Background Jobs**: Consider pre-calculating matches for active users
6. **Database Optimization**: Use projection to fetch only needed fields

---

## Future Enhancements

- [ ] Machine learning for improved matching
- [ ] User feedback on match quality
- [ ] Match history and analytics
- [ ] Notification system for new matches
- [ ] Mutual interest detection
- [ ] Group matching (3+ users)
- [ ] Skill verification before matching
- [ ] Time zone compatibility
- [ ] Language preferences
- [ ] Match expiration (refresh stale matches)
