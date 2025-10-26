# Security Setup Guide

## Quick Start

Follow these steps to set up all security features in the SkillSwap Network application.

## Installation (5 minutes)

### Backend Dependencies

```bash
cd backend
npm install
```

**New Security Packages:**
- `helmet@^7.1.0` - Security headers
- `express-mongo-sanitize@^2.2.0` - NoSQL injection protection
- `xss-clean@^0.1.4` - XSS protection
- `cookie-parser@^1.4.6` - Cookie handling

### Frontend Dependencies

```bash
cd frontend
npm install
```

**New Security Packages:**
- `dompurify@^3.0.8` - XSS protection
- `js-cookie@^3.0.5` - Cookie utilities

## Environment Configuration

### Backend `.env`

Update your `.env` file with these security variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string

# JWT Configuration (IMPORTANT: Change these!)
JWT_SECRET=your_very_long_random_secret_key_here
JWT_REFRESH_SECRET=your_different_very_long_random_secret_key_here

# Environment
NODE_ENV=production

# Frontend URL (for CORS)
FRONTEND_URL=https://your-production-domain.com

# Redis (Optional)
REDIS_URL=redis://localhost:6379
```

**Generate Strong Secrets:**
```bash
# Linux/Mac
openssl rand -base64 64

# Windows PowerShell
[Convert]::ToBase64String((1..64 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))

# Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('base64'))"
```

## Security Features Overview

### ✅ Implemented Features

1. **Helmet.js** - Security headers
2. **NoSQL Injection Protection** - Sanitize MongoDB queries
3. **XSS Protection** - Clean malicious scripts
4. **Rate Limiting** - Prevent brute force attacks
5. **Strong Password Policy** - Enforce password requirements
6. **JWT with Refresh Tokens** - Secure authentication
7. **HTTP-Only Cookies** - Prevent XSS token theft
8. **Token Blacklisting** - Invalidate tokens on logout
9. **Input Sanitization** - Clean all user inputs
10. **CORS Configuration** - Restrict origins
11. **Request Size Limits** - Prevent payload attacks
12. **API Versioning** - `/api/v1/` prefix

## Testing Security Features

### 1. Test Rate Limiting

**General Routes (100 req/15min):**
```bash
# Send 101 requests quickly
for i in {1..101}; do
  curl http://localhost:5000/api/v1/skills
done
# Should get rate limited on 101st request
```

**Auth Routes (5 req/15min):**
```bash
# Try logging in 6 times
for i in {1..6}; do
  curl -X POST http://localhost:5000/api/v1/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrong"}'
done
# Should get rate limited on 6th attempt
```

### 2. Test Password Policy

Try registering with weak passwords:

```bash
# Too short (should fail)
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"short"}'

# No uppercase (should fail)
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"password123!"}'

# Strong password (should succeed)
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"Password123!"}'
```

### 3. Test Token Blacklisting

```bash
# 1. Login and save token
TOKEN=$(curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Password123!"}' \
  | jq -r '.data.accessToken')

# 2. Access protected route (should work)
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer $TOKEN"

# 3. Logout
curl -X POST http://localhost:5000/api/v1/auth/logout \
  -H "Authorization: Bearer $TOKEN"

# 4. Try to access protected route again (should fail)
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Test XSS Protection

Try submitting malicious content:

```bash
# Backend sanitization
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"<script>alert(\"XSS\")</script>","email":"test@test.com","password":"Password123!"}'
# Name should be sanitized
```

### 5. Test NoSQL Injection

Try MongoDB operator injection:

```bash
# Should be sanitized
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":{"$gt":""},"password":{"$gt":""}}'
# Should fail with invalid credentials
```

### 6. Test CORS

```bash
# From unauthorized origin (should fail in production)
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Origin: https://malicious-site.com" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Password123!"}'
```

### 7. Test Security Headers

```bash
# Check security headers
curl -I http://localhost:5000/

# Should see headers like:
# X-Content-Type-Options: nosniff
# X-Frame-Options: DENY
# X-XSS-Protection: 1; mode=block
```

## Frontend Security Setup

### 1. Update API Service

Update your axios configuration to use cookies:

```javascript
// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  withCredentials: true, // Important: Send cookies
});

export default api;
```

### 2. Use Sanitization Utilities

```javascript
import { sanitizeHtml, sanitizeInput } from './utils/sanitize';

// Sanitize user input before display
const safeContent = sanitizeHtml(userGeneratedContent);

// Sanitize input before sending to API
const cleanInput = sanitizeInput(formData.bio);
```

### 3. Update Auth Context

Remove localStorage usage, rely on HTTP-only cookies:

```javascript
// Login - no need to store token manually
const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  // Token automatically stored in HTTP-only cookie
  setUser(response.data.data.user);
};

// Logout
const logout = async () => {
  await api.post('/auth/logout');
  // Cookie automatically cleared
  setUser(null);
};
```

## Production Deployment

### 1. Enable HTTPS

**Using Let's Encrypt (Free):**

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot

# Generate certificate
sudo certbot certonly --standalone -d your-domain.com

# Certificate files will be at:
# /etc/letsencrypt/live/your-domain.com/fullchain.pem
# /etc/letsencrypt/live/your-domain.com/privkey.pem
```

**Update Express Server:**

```javascript
const https = require('https');
const fs = require('fs');

if (process.env.NODE_ENV === 'production') {
  const options = {
    key: fs.readFileSync('/etc/letsencrypt/live/your-domain.com/privkey.pem'),
    cert: fs.readFileSync('/etc/letsencrypt/live/your-domain.com/fullchain.pem'),
  };
  
  https.createServer(options, app).listen(443, () => {
    console.log('HTTPS Server running on port 443');
  });
} else {
  app.listen(PORT, () => {
    console.log(`HTTP Server running on port ${PORT}`);
  });
}
```

### 2. Configure Production Environment

```env
NODE_ENV=production
FRONTEND_URL=https://your-production-domain.com
JWT_SECRET=your_production_secret
JWT_REFRESH_SECRET=your_production_refresh_secret
```

### 3. Database Security

**MongoDB Atlas:**
- Enable IP whitelist
- Use strong passwords
- Enable encryption at rest
- Enable audit logs
- Regular backups

**Self-Hosted MongoDB:**
```bash
# Enable authentication
mongod --auth

# Create admin user
use admin
db.createUser({
  user: "admin",
  pwd: "strong_password",
  roles: ["root"]
})

# Create app user
use skillswap
db.createUser({
  user: "skillswap_app",
  pwd: "strong_password",
  roles: ["readWrite"]
})
```

### 4. Firewall Configuration

```bash
# Allow only necessary ports
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

## Security Monitoring

### 1. Set Up Logging

```javascript
// Install winston
npm install winston

// Configure logger
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

// Log security events
logger.info('Failed login attempt', { email, ip: req.ip });
logger.error('Security breach detected', { details });
```

### 2. Monitor Failed Logins

```javascript
// Track failed login attempts
const failedLogins = new Map();

// In login controller
if (!isPasswordMatch) {
  const attempts = failedLogins.get(email) || 0;
  failedLogins.set(email, attempts + 1);
  
  if (attempts >= 5) {
    // Alert admin or lock account
    logger.warn('Multiple failed login attempts', { email, attempts });
  }
}
```

### 3. Set Up Alerts

**Using PM2:**
```bash
npm install -g pm2

# Start with monitoring
pm2 start server.js --name skillswap-api
pm2 monit
```

**Email Alerts:**
```javascript
// Install nodemailer
npm install nodemailer

// Send alert on security events
const sendSecurityAlert = async (event, details) => {
  await transporter.sendMail({
    to: 'admin@skillswap.com',
    subject: `Security Alert: ${event}`,
    text: JSON.stringify(details, null, 2),
  });
};
```

## Security Checklist

### Pre-Launch

- [ ] All dependencies installed
- [ ] Strong JWT secrets generated
- [ ] HTTPS enabled
- [ ] CORS configured for production domain
- [ ] Rate limiting tested
- [ ] Password policy enforced
- [ ] Token blacklist working
- [ ] Input sanitization tested
- [ ] XSS protection verified
- [ ] NoSQL injection protection tested
- [ ] Error messages don't leak info
- [ ] Database authentication enabled
- [ ] Firewall configured
- [ ] Logging enabled
- [ ] Monitoring set up

### Post-Launch

- [ ] Monitor error logs daily
- [ ] Review failed login attempts
- [ ] Check rate limit triggers
- [ ] Update dependencies weekly
- [ ] Run security audit monthly
- [ ] Rotate JWT secrets quarterly
- [ ] Penetration testing quarterly

## Troubleshooting

### CORS Issues

**Problem:** Frontend can't connect to API

**Solution:**
```javascript
// Ensure FRONTEND_URL matches exactly
FRONTEND_URL=https://your-domain.com  // No trailing slash

// Check CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL,
  credentials: true,
};
```

### Cookie Not Set

**Problem:** HTTP-only cookie not being set

**Solution:**
```javascript
// Ensure secure flag matches environment
secure: process.env.NODE_ENV === 'production'

// In development, use HTTP (not HTTPS)
// In production, use HTTPS
```

### Rate Limit Too Strict

**Problem:** Legitimate users getting rate limited

**Solution:**
```javascript
// Adjust limits
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200, // Increase limit
  skipSuccessfulRequests: true, // Don't count successful requests
});
```

### Token Blacklist Growing

**Problem:** TokenBlacklist collection growing too large

**Solution:**
```javascript
// TTL index automatically deletes expired tokens
// Verify index exists:
db.tokenblacklists.getIndexes()

// Should see: { expiresAt: 1 }, { expireAfterSeconds: 0 }
```

## Additional Resources

- **SECURITY.md** - Complete security documentation
- **OWASP Top 10** - https://owasp.org/www-project-top-ten/
- **Node.js Security** - https://nodejs.org/en/docs/guides/security/
- **Express Security** - https://expressjs.com/en/advanced/best-practice-security.html

## Support

For security questions or to report vulnerabilities:
- Email: security@skillswap.com
- Review: SECURITY.md#incident-response

---

**Last Updated:** October 23, 2025
