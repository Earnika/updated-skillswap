# JWT Authentication System

Complete JWT-based authentication system for SkillSwap Network with bcrypt password hashing, token management, and comprehensive validation.

## Architecture

```
/server
  /controllers
    authController.js       # Register, login, profile management
  /middleware
    auth.js                 # JWT verification middleware
    validation.js           # Express-validator rules
  /routes
    auth.js                 # Auth route definitions
  /utils
    tokenUtils.js           # JWT generation and verification
  /models
    User.js                 # User schema with password hashing
```

## Features

✅ **User Registration** with password hashing (bcryptjs)  
✅ **User Login** with credential validation  
✅ **JWT Token Generation** (30-day expiry)  
✅ **Protected Routes** with token verification  
✅ **Profile Management** (get/update)  
✅ **Comprehensive Validation** (express-validator)  
✅ **Error Handling** (400, 401, 404, 500)  
✅ **Password Security** (uppercase, lowercase, number required)  
✅ **Email Uniqueness** validation  
✅ **Token Expiry** handling  

## Components

### 1. Token Utils (`/utils/tokenUtils.js`)

**`generateToken(userId)`**
- Creates JWT with user ID payload
- 30-day expiration
- Uses `JWT_SECRET` from environment

**`verifyToken(token)`**
- Decodes and validates JWT
- Throws specific errors for expired/invalid tokens

### 2. Auth Middleware (`/middleware/auth.js`)

**`protect`**
- Verifies JWT from Authorization header
- Attaches user to `req.user`
- Returns 401 for missing/invalid tokens

**`optionalAuth`**
- Attaches user if token exists
- Doesn't fail if token is missing
- Useful for public routes with optional auth

### 3. Validation Middleware (`/middleware/validation.js`)

**`registerValidation`**
- Name: 2-100 characters
- Email: Valid format, normalized
- Password: Min 6 chars, must contain uppercase, lowercase, number

**`loginValidation`**
- Email: Required, valid format
- Password: Required

**`updateProfileValidation`**
- All fields optional
- Name: 2-100 characters
- Email: Valid format
- Bio: Max 500 characters
- Location: Max 100 characters
- Avatar: Valid URL

**`handleValidationErrors`**
- Formats validation errors consistently
- Returns 400 with field-specific error messages

### 4. Auth Controller (`/controllers/authController.js`)

**`register(req, res)`**
- Creates new user with hashed password
- Checks for duplicate email
- Returns user data + JWT token
- Status: 201 (success), 400 (duplicate), 500 (error)

**`login(req, res)`**
- Validates credentials using bcrypt
- Returns user data + JWT token
- Status: 200 (success), 401 (invalid), 500 (error)

**`getProfile(req, res)`**
- Returns logged-in user's full profile
- Requires authentication
- Status: 200 (success), 404 (not found), 500 (error)

**`updateProfile(req, res)`**
- Updates user information
- Checks email uniqueness if changed
- Supports skills and availability updates
- Status: 200 (success), 400 (duplicate email), 404 (not found), 500 (error)

### 5. Auth Routes (`/routes/auth.js`)

| Method | Endpoint | Access | Middleware |
|--------|----------|--------|------------|
| POST | `/api/auth/register` | Public | `registerValidation` |
| POST | `/api/auth/login` | Public | `loginValidation` |
| GET | `/api/auth/profile` | Private | `protect` |
| PUT | `/api/auth/profile` | Private | `protect`, `updateProfileValidation` |

## Security Features

### Password Hashing
- Uses bcryptjs with salt rounds: 10
- Automatic hashing via Mongoose pre-save hook
- Password never returned in responses (select: false)

### JWT Security
- Tokens signed with `JWT_SECRET`
- 30-day expiration
- Payload contains only user ID
- Verified on every protected route

### Validation
- Email format validation
- Password strength requirements
- Input sanitization (trim, normalize)
- Max length constraints

### Error Handling
- Generic "Invalid email or password" (prevents user enumeration)
- Specific validation errors for registration
- Token expiry detection
- Consistent error response format

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    "user": { ... },
    "token": "..."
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
      "message": "Error message"
    }
  ]
}
```

## Environment Variables

Required in `.env`:
```
JWT_SECRET=your_super_secret_key_change_in_production
```

## Testing

### Using REST Client (VS Code)
1. Install "REST Client" extension
2. Open `test-auth.http`
3. Click "Send Request" above each test
4. Copy token from login/register response
5. Replace `@token` variable for protected routes

### Using cURL
See `AUTH_ENDPOINTS.md` for cURL examples

### Using Postman
1. Import endpoints from documentation
2. Set Authorization type to "Bearer Token"
3. Use token from login/register response

## Usage Example

### Backend (Express Route)
```javascript
import { protect } from './middleware/auth.js';

// Protected route
router.get('/sessions', protect, async (req, res) => {
  // req.user is available here
  const sessions = await Session.find({ learner: req.user._id });
  res.json({ sessions });
});
```

### Frontend (React + Axios)
```javascript
// Login
const { data } = await axios.post('/api/auth/login', {
  email: 'user@example.com',
  password: 'Password123'
});

// Save token
localStorage.setItem('token', data.data.token);

// Configure axios defaults
axios.defaults.headers.common['Authorization'] = 
  `Bearer ${localStorage.getItem('token')}`;

// Make authenticated requests
const profile = await axios.get('/api/auth/profile');
```

## Error Codes

| Code | Meaning | Common Causes |
|------|---------|---------------|
| 400 | Bad Request | Validation errors, duplicate email |
| 401 | Unauthorized | Missing/invalid token, wrong password |
| 404 | Not Found | User doesn't exist |
| 500 | Server Error | Database errors, unexpected issues |

## Best Practices

1. **Always use HTTPS in production**
2. **Store JWT_SECRET securely** (never commit to git)
3. **Use strong passwords** (enforce in validation)
4. **Implement rate limiting** for login attempts
5. **Add refresh token** mechanism for long-lived sessions
6. **Log authentication events** for security auditing
7. **Implement password reset** functionality
8. **Add email verification** for new accounts
9. **Use httpOnly cookies** for token storage (more secure than localStorage)
10. **Implement CSRF protection** if using cookies

## Future Enhancements

- [ ] Refresh token mechanism
- [ ] Password reset via email
- [ ] Email verification
- [ ] Two-factor authentication (2FA)
- [ ] OAuth integration (Google, GitHub)
- [ ] Rate limiting on login attempts
- [ ] Account lockout after failed attempts
- [ ] Session management (logout all devices)
- [ ] Password change endpoint
- [ ] Account deletion

## Troubleshooting

### "JWT_SECRET is not defined"
- Create `.env` file in `/server`
- Add `JWT_SECRET=your_secret_key`

### "User with this email already exists"
- Email is already registered
- Use different email or login instead

### "Not authorized, no token provided"
- Include Authorization header: `Bearer <token>`
- Check token is not expired

### "Invalid token"
- Token is malformed or tampered
- Login again to get new token

### "Token has expired"
- Token is older than 30 days
- Login again to get new token

### Validation errors
- Check password meets requirements (uppercase, lowercase, number)
- Ensure email is valid format
- Verify all required fields are provided
