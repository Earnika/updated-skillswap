# Authentication API Endpoints

Base URL: `http://localhost:5000/api/auth`

## Endpoints

### 1. Register User
**POST** `/api/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "avatar": "https://example.com/avatar.jpg",
  "bio": "Full-stack developer passionate about teaching",
  "location": "San Francisco, CA"
}
```

**Validation Rules:**
- `name`: Required, 2-100 characters
- `email`: Required, valid email format
- `password`: Required, min 6 characters, must contain uppercase, lowercase, and number
- `avatar`, `bio`, `location`: Optional

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "https://example.com/avatar.jpg",
      "bio": "Full-stack developer passionate about teaching",
      "location": "San Francisco, CA",
      "skillCredits": 5,
      "rating": 0,
      "totalReviews": 0,
      "createdAt": "2025-10-20T16:54:30.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "User with this email already exists"
}
```

**Validation Error (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "password",
      "message": "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    }
  ]
}
```

---

### 2. Login User
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Validation Rules:**
- `email`: Required, valid email format
- `password`: Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "https://example.com/avatar.jpg",
      "bio": "Full-stack developer passionate about teaching",
      "location": "San Francisco, CA",
      "skillCredits": 5,
      "rating": 4.5,
      "totalReviews": 10,
      "skillsOffered": [],
      "skillsWanted": [],
      "availability": [],
      "createdAt": "2025-10-20T16:54:30.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

### 3. Get Profile
**GET** `/api/auth/profile`

**Headers:**
```
Authorization: Bearer <token>
```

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
      "skillCredits": 5,
      "rating": 4.5,
      "totalReviews": 10,
      "skillsOffered": [
        {
          "name": "React",
          "category": "Web Development",
          "experienceLevel": "expert",
          "description": "5 years of React experience"
        }
      ],
      "skillsWanted": [
        {
          "name": "Python",
          "category": "Backend",
          "desiredLevel": "intermediate"
        }
      ],
      "availability": [
        {
          "day": "monday",
          "timeSlots": ["9:00-12:00", "14:00-17:00"]
        }
      ],
      "createdAt": "2025-10-20T16:54:30.000Z",
      "updatedAt": "2025-10-20T17:30:00.000Z"
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Not authorized, no token provided"
}
```

**Error Response (401 - Invalid Token):**
```json
{
  "success": false,
  "message": "Invalid token"
}
```

**Error Response (401 - Expired Token):**
```json
{
  "success": false,
  "message": "Token has expired"
}
```

---

### 4. Update Profile
**PUT** `/api/auth/profile`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body (all fields optional):**
```json
{
  "name": "John Smith",
  "email": "johnsmith@example.com",
  "bio": "Updated bio",
  "location": "New York, NY",
  "avatar": "https://example.com/new-avatar.jpg",
  "skillsOffered": [
    {
      "name": "React",
      "category": "Web Development",
      "experienceLevel": "expert",
      "description": "5+ years experience"
    },
    {
      "name": "Node.js",
      "category": "Backend",
      "experienceLevel": "advanced",
      "description": "Building scalable APIs"
    }
  ],
  "skillsWanted": [
    {
      "name": "Machine Learning",
      "category": "AI/ML",
      "desiredLevel": "beginner"
    }
  ],
  "availability": [
    {
      "day": "monday",
      "timeSlots": ["10:00-12:00", "15:00-18:00"]
    },
    {
      "day": "wednesday",
      "timeSlots": ["14:00-17:00"]
    }
  ]
}
```

**Validation Rules:**
- `name`: 2-100 characters
- `email`: Valid email format
- `bio`: Max 500 characters
- `location`: Max 100 characters
- `avatar`: Valid URL

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Smith",
      "email": "johnsmith@example.com",
      "avatar": "https://example.com/new-avatar.jpg",
      "bio": "Updated bio",
      "location": "New York, NY",
      "skillCredits": 5,
      "rating": 4.5,
      "totalReviews": 10,
      "skillsOffered": [...],
      "skillsWanted": [...],
      "availability": [...],
      "updatedAt": "2025-10-20T18:00:00.000Z"
    }
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Email is already in use"
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Not authorized, no token provided"
}
```

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123"
  }'
```

### Get Profile
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Update Profile
```bash
curl -X PUT http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Smith",
    "bio": "Updated bio"
  }'
```

---

## Error Status Codes

- **400**: Bad Request (validation errors, duplicate email)
- **401**: Unauthorized (invalid/missing token, wrong credentials)
- **404**: Not Found (user not found)
- **500**: Internal Server Error

---

## Token Usage

1. After successful registration or login, save the token
2. Include token in Authorization header for protected routes:
   ```
   Authorization: Bearer <your_token_here>
   ```
3. Token expires after 30 days
4. Store token securely (localStorage, sessionStorage, or httpOnly cookie)

---

## Frontend Integration Example

```javascript
// Register
const response = await axios.post('/api/auth/register', {
  name: 'John Doe',
  email: 'john@example.com',
  password: 'Password123'
});

// Save token
localStorage.setItem('token', response.data.data.token);

// Use token for authenticated requests
const config = {
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
};

const profile = await axios.get('/api/auth/profile', config);
```
