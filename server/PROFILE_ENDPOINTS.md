# Profile & Skills Management API

RESTful APIs for managing user profiles, skills, and availability in SkillSwap Network.

Base URL: `http://localhost:5000/api/profile`

---

## Endpoints Overview

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| PUT | `/skills/offered` | Private | Update skills user can teach |
| PUT | `/skills/wanted` | Private | Update skills user wants to learn |
| PUT | `/availability` | Private | Set weekly availability schedule |
| POST | `/avatar` | Private | Upload/update profile picture |
| GET | `/:userId` | Public | Get user profile by ID |
| GET | `/search` | Public | Search users by skills |
| GET | `/all` | Public | Get all users (paginated) |

---

## 1. Update Skills Offered

**PUT** `/api/profile/skills/offered`

Update the list of skills a user can teach.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "skillsOffered": [
    {
      "name": "React",
      "category": "Web Development",
      "experienceLevel": "expert",
      "description": "5+ years building React applications"
    },
    {
      "name": "Node.js",
      "category": "Backend Development",
      "experienceLevel": "advanced",
      "description": "Building scalable REST APIs"
    },
    {
      "name": "MongoDB",
      "category": "Database",
      "experienceLevel": "intermediate",
      "description": "NoSQL database design and optimization"
    }
  ]
}
```

**Validation Rules:**
- `skillsOffered`: Array, required, not empty
- `name`: String, 2-50 characters
- `category`: String, 2-50 characters
- `experienceLevel`: Enum (`beginner`, `intermediate`, `advanced`, `expert`)
- `description`: String, optional, max 200 characters

**Success Response (200):**
```json
{
  "success": true,
  "message": "Skills offered updated successfully",
  "data": {
    "skillsOffered": [
      {
        "name": "React",
        "category": "Web Development",
        "experienceLevel": "expert",
        "description": "5+ years building React applications"
      }
    ]
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "skillsOffered.0.experienceLevel",
      "message": "Experience level must be: beginner, intermediate, advanced, or expert"
    }
  ]
}
```

---

## 2. Update Skills Wanted

**PUT** `/api/profile/skills/wanted`

Update the list of skills a user wants to learn.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "skillsWanted": [
    {
      "name": "Python",
      "category": "Programming",
      "desiredLevel": "intermediate"
    },
    {
      "name": "Machine Learning",
      "category": "AI/ML",
      "desiredLevel": "beginner"
    },
    {
      "name": "Docker",
      "category": "DevOps",
      "desiredLevel": "advanced"
    }
  ]
}
```

**Validation Rules:**
- `skillsWanted`: Array, required, not empty
- `name`: String, 2-50 characters
- `category`: String, 2-50 characters
- `desiredLevel`: Enum (`beginner`, `intermediate`, `advanced`, `expert`)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Skills wanted updated successfully",
  "data": {
    "skillsWanted": [
      {
        "name": "Python",
        "category": "Programming",
        "desiredLevel": "intermediate"
      }
    ]
  }
}
```

---

## 3. Update Availability

**PUT** `/api/profile/availability`

Set weekly availability schedule for teaching sessions.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "availability": [
    {
      "day": "monday",
      "timeSlots": ["09:00-12:00", "14:00-17:00"]
    },
    {
      "day": "wednesday",
      "timeSlots": ["10:00-13:00", "15:00-18:00"]
    },
    {
      "day": "friday",
      "timeSlots": ["13:00-16:00"]
    }
  ]
}
```

**Validation Rules:**
- `availability`: Array, required, not empty
- `day`: Enum (`monday`, `tuesday`, `wednesday`, `thursday`, `friday`, `saturday`, `sunday`)
- `timeSlots`: Array of strings, required, not empty
- Time slot format: `HH:MM-HH:MM` (24-hour format)
- Start time must be before end time

**Success Response (200):**
```json
{
  "success": true,
  "message": "Availability updated successfully",
  "data": {
    "availability": [
      {
        "day": "monday",
        "timeSlots": ["09:00-12:00", "14:00-17:00"]
      }
    ]
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid time slot \"17:00-15:00\" on monday: start time must be before end time"
}
```

**Validation Error (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "availability.0.timeSlots.0",
      "message": "Time slot must be in format HH:MM-HH:MM (e.g., 09:00-12:00)"
    }
  ]
}
```

---

## 4. Upload Avatar

**POST** `/api/profile/avatar`

Upload or update user profile picture.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "avatar": "https://example.com/avatars/user123.jpg"
}
```

**Note:** This endpoint accepts a URL. For actual file uploads, integrate with:
- **Cloudinary**: Cloud-based image storage
- **AWS S3**: Amazon storage service
- **Multer**: Local file upload middleware

**Success Response (200):**
```json
{
  "success": true,
  "message": "Avatar updated successfully",
  "data": {
    "avatar": "https://example.com/avatars/user123.jpg"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid avatar URL format"
}
```

---

## 5. Get User Profile

**GET** `/api/profile/:userId`

Get public profile of any user by their ID.

**Parameters:**
- `userId`: MongoDB ObjectId (required)

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "https://example.com/avatar.jpg",
      "bio": "Full-stack developer passionate about teaching",
      "location": "San Francisco, CA",
      "skillsOffered": [
        {
          "name": "React",
          "category": "Web Development",
          "experienceLevel": "expert",
          "description": "5+ years experience"
        }
      ],
      "skillsWanted": [
        {
          "name": "Python",
          "category": "Programming",
          "desiredLevel": "intermediate"
        }
      ],
      "availability": [
        {
          "day": "monday",
          "timeSlots": ["09:00-12:00", "14:00-17:00"]
        }
      ],
      "skillCredits": 8,
      "rating": 4.7,
      "totalReviews": 15,
      "createdAt": "2025-10-15T10:30:00.000Z",
      "updatedAt": "2025-10-20T16:45:00.000Z"
    }
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "User not found"
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "userId",
      "message": "Invalid user ID format"
    }
  ]
}
```

---

## 6. Search Users by Skills

**GET** `/api/profile/search`

Search for users based on skills, category, experience level, or location.

**Query Parameters:**
- `skill`: Skill name (partial match, case-insensitive)
- `category`: Skill category (partial match, case-insensitive)
- `experienceLevel`: Exact match (`beginner`, `intermediate`, `advanced`, `expert`)
- `location`: Location (partial match, case-insensitive)

**Example Request:**
```
GET /api/profile/search?skill=react&experienceLevel=expert&location=san francisco
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 3,
  "data": {
    "users": [
      {
        "id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com",
        "avatar": "https://example.com/avatar.jpg",
        "bio": "React expert with 5+ years experience",
        "location": "San Francisco, CA",
        "skillsOffered": [
          {
            "name": "React",
            "category": "Web Development",
            "experienceLevel": "expert",
            "description": "Building scalable React apps"
          }
        ],
        "rating": 4.8,
        "totalReviews": 20,
        "skillCredits": 10
      }
    ]
  }
}
```

**Note:** Results are sorted by rating (descending) and limited to 20 users.

---

## 7. Get All Users

**GET** `/api/profile/all`

Get paginated list of all users.

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 10, max: 50)

**Example Request:**
```
GET /api/profile/all?page=2&limit=20
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 20,
  "total": 150,
  "page": 2,
  "pages": 8,
  "data": {
    "users": [
      {
        "id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com",
        "avatar": "https://example.com/avatar.jpg",
        "bio": "Full-stack developer",
        "location": "San Francisco, CA",
        "skillsOffered": [...],
        "skillsWanted": [...],
        "availability": [...],
        "skillCredits": 5,
        "rating": 4.5,
        "totalReviews": 10,
        "createdAt": "2025-10-15T10:30:00.000Z",
        "updatedAt": "2025-10-20T16:45:00.000Z"
      }
    ]
  }
}
```

---

## Testing with cURL

### Update Skills Offered
```bash
curl -X PUT http://localhost:5000/api/profile/skills/offered \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skillsOffered": [
      {
        "name": "React",
        "category": "Web Development",
        "experienceLevel": "expert",
        "description": "5+ years experience"
      }
    ]
  }'
```

### Update Skills Wanted
```bash
curl -X PUT http://localhost:5000/api/profile/skills/wanted \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skillsWanted": [
      {
        "name": "Python",
        "category": "Programming",
        "desiredLevel": "intermediate"
      }
    ]
  }'
```

### Update Availability
```bash
curl -X PUT http://localhost:5000/api/profile/availability \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "availability": [
      {
        "day": "monday",
        "timeSlots": ["09:00-12:00", "14:00-17:00"]
      }
    ]
  }'
```

### Upload Avatar
```bash
curl -X POST http://localhost:5000/api/profile/avatar \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "avatar": "https://example.com/avatar.jpg"
  }'
```

### Get User Profile
```bash
curl -X GET http://localhost:5000/api/profile/507f1f77bcf86cd799439011
```

### Search Users
```bash
curl -X GET "http://localhost:5000/api/profile/search?skill=react&experienceLevel=expert"
```

### Get All Users
```bash
curl -X GET "http://localhost:5000/api/profile/all?page=1&limit=10"
```

---

## Error Status Codes

- **400**: Bad Request (validation errors, invalid data)
- **401**: Unauthorized (missing/invalid token)
- **404**: Not Found (user doesn't exist)
- **500**: Internal Server Error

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

// Update skills offered
const updateSkills = async () => {
  const response = await api.put('/profile/skills/offered', {
    skillsOffered: [
      {
        name: 'React',
        category: 'Web Development',
        experienceLevel: 'expert',
        description: '5+ years experience'
      }
    ]
  });
  console.log(response.data);
};

// Search users
const searchUsers = async (skill) => {
  const response = await axios.get(`/api/profile/search?skill=${skill}`);
  console.log(response.data.data.users);
};

// Get user profile
const getProfile = async (userId) => {
  const response = await axios.get(`/api/profile/${userId}`);
  console.log(response.data.data.user);
};
```

---

## Notes

1. **Password Excluded**: User password is never returned in any response
2. **Public Access**: Profile viewing and search are public (no auth required)
3. **Protected Updates**: Only authenticated users can update their own profile
4. **Validation**: All inputs are validated with clear error messages
5. **Time Format**: Use 24-hour format (HH:MM) for time slots
6. **Experience Levels**: Must be lowercase (`beginner`, `intermediate`, `advanced`, `expert`)
7. **Days**: Must be lowercase weekday names (`monday`, `tuesday`, etc.)
