# Profile & Skills Management API

Complete RESTful API system for managing user profiles, skills, and availability in SkillSwap Network.

## Architecture

```
/server
  /controllers
    profileController.js    # Profile and skills management logic
  /middleware
    profileValidation.js    # Express-validator rules for profiles
  /routes
    profile.js              # Profile route definitions
```

## Features

✅ **Skills Management**
- Add/update skills offered (what you can teach)
- Add/update skills wanted (what you want to learn)
- Categorize skills with experience levels

✅ **Availability Management**
- Set weekly availability schedule
- Multiple time slots per day
- Time validation (start < end)

✅ **Profile Operations**
- Get any user's public profile
- Update avatar/profile picture
- Search users by skills
- Paginated user listing

✅ **Validation & Security**
- Comprehensive input validation
- Protected routes (JWT auth)
- Public profile viewing
- Password excluded from responses

## API Endpoints

### Protected Routes (Require Authentication)

| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | `/api/profile/skills/offered` | Update skills you can teach |
| PUT | `/api/profile/skills/wanted` | Update skills you want to learn |
| PUT | `/api/profile/availability` | Set weekly availability |
| POST | `/api/profile/avatar` | Upload/update avatar |

### Public Routes (No Authentication)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/profile/:userId` | Get user profile by ID |
| GET | `/api/profile/search` | Search users by skills |
| GET | `/api/profile/all` | Get all users (paginated) |

## Validation Rules

### Skills Offered
```javascript
{
  name: "2-50 characters, required",
  category: "2-50 characters, required",
  experienceLevel: "beginner | intermediate | advanced | expert",
  description: "Optional, max 200 characters"
}
```

### Skills Wanted
```javascript
{
  name: "2-50 characters, required",
  category: "2-50 characters, required",
  desiredLevel: "beginner | intermediate | advanced | expert"
}
```

### Availability
```javascript
{
  day: "monday | tuesday | wednesday | thursday | friday | saturday | sunday",
  timeSlots: ["HH:MM-HH:MM", ...] // 24-hour format, start < end
}
```

## Controller Functions

### `updateSkillsOffered(req, res)`
**Purpose**: Update user's teaching skills  
**Access**: Private  
**Validation**: Array of skills with name, category, experienceLevel  
**Returns**: Updated skillsOffered array

### `updateSkillsWanted(req, res)`
**Purpose**: Update user's learning goals  
**Access**: Private  
**Validation**: Array of skills with name, category, desiredLevel  
**Returns**: Updated skillsWanted array

### `updateAvailability(req, res)`
**Purpose**: Set weekly teaching schedule  
**Access**: Private  
**Validation**: Array of day + timeSlots, validates time logic  
**Returns**: Updated availability array

### `uploadAvatar(req, res)`
**Purpose**: Update profile picture URL  
**Access**: Private  
**Validation**: Valid URL format  
**Returns**: Updated avatar URL  
**Note**: For file uploads, integrate Cloudinary/AWS S3/Multer

### `getUserProfile(req, res)`
**Purpose**: Get public profile of any user  
**Access**: Public  
**Validation**: Valid MongoDB ObjectId  
**Returns**: Full user profile (password excluded)

### `searchUsersBySkills(req, res)`
**Purpose**: Search users by skills, category, level, location  
**Access**: Public  
**Query Params**: skill, category, experienceLevel, location  
**Returns**: Array of matching users (max 20, sorted by rating)

### `getAllUsers(req, res)`
**Purpose**: Get paginated list of all users  
**Access**: Public  
**Query Params**: page (default: 1), limit (default: 10)  
**Returns**: Paginated user list with metadata

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    "skillsOffered": [...],
    "user": {...}
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "fieldName",
      "message": "Specific error message"
    }
  ]
}
```

### Paginated Response
```json
{
  "success": true,
  "count": 10,
  "total": 150,
  "page": 1,
  "pages": 15,
  "data": {
    "users": [...]
  }
}
```

## Usage Examples

### Update Skills Offered
```javascript
const response = await axios.put('/api/profile/skills/offered', {
  skillsOffered: [
    {
      name: 'React',
      category: 'Web Development',
      experienceLevel: 'expert',
      description: '5+ years experience'
    },
    {
      name: 'Node.js',
      category: 'Backend',
      experienceLevel: 'advanced',
      description: 'Building REST APIs'
    }
  ]
}, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

### Update Skills Wanted
```javascript
const response = await axios.put('/api/profile/skills/wanted', {
  skillsWanted: [
    {
      name: 'Python',
      category: 'Programming',
      desiredLevel: 'intermediate'
    },
    {
      name: 'Machine Learning',
      category: 'AI/ML',
      desiredLevel: 'beginner'
    }
  ]
}, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

### Update Availability
```javascript
const response = await axios.put('/api/profile/availability', {
  availability: [
    {
      day: 'monday',
      timeSlots: ['09:00-12:00', '14:00-17:00']
    },
    {
      day: 'wednesday',
      timeSlots: ['10:00-13:00']
    },
    {
      day: 'friday',
      timeSlots: ['15:00-18:00']
    }
  ]
}, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

### Search Users
```javascript
// Search by skill
const response = await axios.get('/api/profile/search', {
  params: {
    skill: 'react',
    experienceLevel: 'expert',
    location: 'San Francisco'
  }
});

console.log(response.data.data.users);
```

### Get User Profile
```javascript
const userId = '507f1f77bcf86cd799439011';
const response = await axios.get(`/api/profile/${userId}`);
console.log(response.data.data.user);
```

### Get All Users (Paginated)
```javascript
const response = await axios.get('/api/profile/all', {
  params: {
    page: 2,
    limit: 20
  }
});

console.log(`Page ${response.data.page} of ${response.data.pages}`);
console.log(response.data.data.users);
```

## Validation Examples

### Valid Skills Offered
```json
{
  "skillsOffered": [
    {
      "name": "JavaScript",
      "category": "Programming",
      "experienceLevel": "advanced",
      "description": "10 years of JS development"
    }
  ]
}
```

### Invalid Skills Offered (will fail)
```json
{
  "skillsOffered": [
    {
      "name": "JS",  // Too short (min 2 chars)
      "category": "Programming",
      "experienceLevel": "master",  // Invalid level
      "description": "..."
    }
  ]
}
```

### Valid Availability
```json
{
  "availability": [
    {
      "day": "monday",
      "timeSlots": ["09:00-12:00", "14:00-17:00"]
    }
  ]
}
```

### Invalid Availability (will fail)
```json
{
  "availability": [
    {
      "day": "Monday",  // Must be lowercase
      "timeSlots": ["9am-12pm"]  // Wrong format
    }
  ]
}
```

## Error Handling

### 400 - Bad Request
**Causes:**
- Validation errors (invalid format, missing fields)
- Invalid time slots (end before start)
- Invalid experience levels
- Invalid day names

**Example:**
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

### 401 - Unauthorized
**Causes:**
- Missing authentication token
- Invalid/expired token
- Attempting to update profile without auth

**Example:**
```json
{
  "success": false,
  "message": "Not authorized, no token provided"
}
```

### 404 - Not Found
**Causes:**
- User ID doesn't exist
- Invalid MongoDB ObjectId

**Example:**
```json
{
  "success": false,
  "message": "User not found"
}
```

### 500 - Server Error
**Causes:**
- Database connection issues
- Unexpected server errors

**Example:**
```json
{
  "success": false,
  "message": "Server error updating skills offered",
  "error": "Connection timeout"
}
```

## Testing

### Using REST Client (VS Code)
1. Install "REST Client" extension
2. Open `test-profile.http`
3. Set `@token` variable from login response
4. Set `@userId` variable from user creation
5. Click "Send Request" for each test

### Using cURL
See `PROFILE_ENDPOINTS.md` for detailed cURL examples

### Using Postman
1. Create collection for profile endpoints
2. Set Authorization to "Bearer Token"
3. Add token from login/register
4. Test each endpoint with sample data

## Integration with Frontend

### React Component Example
```javascript
import { useState, useEffect } from 'react';
import axios from 'axios';

function SkillsManager() {
  const [skills, setSkills] = useState([]);
  const token = localStorage.getItem('token');

  const updateSkills = async () => {
    try {
      const response = await axios.put(
        '/api/profile/skills/offered',
        { skillsOffered: skills },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('Skills updated:', response.data);
    } catch (error) {
      console.error('Error:', error.response.data);
    }
  };

  return (
    <div>
      {/* Skill management UI */}
      <button onClick={updateSkills}>Save Skills</button>
    </div>
  );
}
```

### Search Component Example
```javascript
function UserSearch() {
  const [results, setResults] = useState([]);
  const [query, setQuery] = useState('');

  const searchUsers = async () => {
    const response = await axios.get('/api/profile/search', {
      params: { skill: query }
    });
    setResults(response.data.data.users);
  };

  return (
    <div>
      <input 
        value={query} 
        onChange={(e) => setQuery(e.target.value)} 
        placeholder="Search skills..."
      />
      <button onClick={searchUsers}>Search</button>
      
      {results.map(user => (
        <div key={user.id}>
          <h3>{user.name}</h3>
          <p>Rating: {user.rating} ({user.totalReviews} reviews)</p>
        </div>
      ))}
    </div>
  );
}
```

## Best Practices

1. **Always validate on frontend** before sending requests
2. **Handle errors gracefully** with user-friendly messages
3. **Use debouncing** for search queries
4. **Cache user profiles** to reduce API calls
5. **Show loading states** during API requests
6. **Implement optimistic updates** for better UX
7. **Validate time slots** on frontend (start < end)
8. **Limit skill arrays** to reasonable sizes (e.g., max 10)
9. **Use autocomplete** for skill names (consistency)
10. **Show validation errors** next to form fields

## Future Enhancements

- [ ] File upload support (Multer/Cloudinary integration)
- [ ] Skill verification/endorsements
- [ ] Skill categories from predefined list
- [ ] Advanced search filters (rating, credits, availability)
- [ ] User recommendations based on skills
- [ ] Skill matching algorithm
- [ ] Export profile as PDF/resume
- [ ] Bulk operations for skills
- [ ] Skill analytics (most popular, trending)
- [ ] Calendar integration for availability

## Database Indexes

The User model includes indexes for optimal query performance:

```javascript
// Existing indexes in User.js
userSchema.index({ email: 1 });
userSchema.index({ 'skillsOffered.name': 1 });
userSchema.index({ 'skillsOffered.category': 1 });
userSchema.index({ 'skillsWanted.name': 1 });
userSchema.index({ 'skillsWanted.category': 1 });
userSchema.index({ location: 1 });
userSchema.index({ rating: -1 });
```

These indexes ensure fast searches for:
- Skills by name
- Skills by category
- Users by location
- Users by rating

## Security Considerations

1. **Authentication Required**: All update operations require valid JWT
2. **User Isolation**: Users can only update their own profile
3. **Input Sanitization**: All inputs are trimmed and validated
4. **Password Protection**: Password never returned in responses
5. **Rate Limiting**: Consider adding rate limits for search endpoints
6. **XSS Prevention**: Validate and sanitize all user inputs
7. **SQL Injection**: Using Mongoose prevents NoSQL injection

## Troubleshooting

### "Validation failed" errors
- Check field names match exactly (case-sensitive)
- Ensure experience levels are lowercase
- Verify time format is HH:MM-HH:MM (24-hour)
- Check day names are lowercase weekdays

### "Not authorized" errors
- Verify token is included in Authorization header
- Check token format: `Bearer <token>`
- Ensure token hasn't expired (30-day limit)

### "User not found" errors
- Verify user ID is valid MongoDB ObjectId
- Check user exists in database
- Ensure correct userId parameter

### Search returns no results
- Check query parameters are spelled correctly
- Use partial matches (case-insensitive)
- Verify users have matching skills in database

## Performance Tips

1. **Pagination**: Always use pagination for large result sets
2. **Indexing**: Ensure database indexes are created
3. **Caching**: Cache frequently accessed profiles
4. **Lazy Loading**: Load user details on demand
5. **Debouncing**: Debounce search queries (300-500ms)
6. **Limit Results**: Search endpoint limits to 20 users
7. **Select Fields**: Only fetch needed fields in queries

## Summary

The Profile & Skills Management API provides:
- ✅ Complete CRUD operations for skills and availability
- ✅ Comprehensive validation with clear error messages
- ✅ Public and protected endpoints
- ✅ Search and discovery features
- ✅ Pagination for large datasets
- ✅ Security through JWT authentication
- ✅ Optimized database queries with indexes

All endpoints follow RESTful conventions and return consistent JSON responses.
