# Security Implementation Guide

## Overview

This document outlines all security measures implemented in the SkillSwap Network application to protect against common vulnerabilities and attacks.

## Table of Contents

1. [Backend Security](#backend-security)
2. [Frontend Security](#frontend-security)
3. [API Security](#api-security)
4. [Authentication & Authorization](#authentication--authorization)
5. [Data Protection](#data-protection)
6. [Security Checklist](#security-checklist)
7. [Incident Response](#incident-response)
8. [Regular Security Audits](#regular-security-audits)

---

## Backend Security

### 1. Security Headers (Helmet.js)

**Implementation:** `server.js`

```javascript
app.use(helmet());
```

**Protection Against:**
- XSS attacks
- Clickjacking
- MIME type sniffing
- DNS prefetch control

**Headers Set:**
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security` (HTTPS only)
- `Content-Security-Policy`

### 2. NoSQL Injection Protection

**Implementation:** `server.js`

```javascript
app.use(mongoSanitize());
```

**Protection Against:**
- MongoDB operator injection ($gt, $ne, etc.)
- Query manipulation
- Data exfiltration

**How it Works:**
- Removes `$` and `.` characters from user input
- Prevents malicious query operators

### 3. XSS Protection

**Implementation:** `server.js`

```javascript
app.use(xss());
```

**Protection Against:**
- Cross-Site Scripting attacks
- Malicious script injection
- HTML injection

**How it Works:**
- Sanitizes user input
- Escapes HTML special characters
- Removes dangerous tags

### 4. Rate Limiting

**Implementation:** `server.js`

**General Routes:**
- 100 requests per 15 minutes per IP
- Prevents brute force attacks
- Protects against DDoS

**Auth Routes:**
- 5 requests per 15 minutes per IP
- Prevents credential stuffing
- Protects against account enumeration

```javascript
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
});
```

### 5. Input Validation & Sanitization

**Implementation:** `utils/sanitizer.js`, `utils/passwordValidator.js`

**Features:**
- Sanitize all user inputs
- Remove HTML tags
- Escape special characters
- Validate file uploads
- URL validation

**Example:**
```javascript
const { sanitizeString, sanitizeEmail } = require('../utils/sanitizer');

name = sanitizeString(name);
email = sanitizeEmail(email);
```

### 6. Password Security

**Implementation:** `models/User.js`, `utils/passwordValidator.js`

**Requirements:**
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

**Hashing:**
- bcrypt with 10 rounds (salt)
- Passwords never logged
- Passwords never exposed in API responses

```javascript
const salt = await bcrypt.genSalt(10);
this.password = await bcrypt.hash(this.password, salt);
```

### 7. JWT Security

**Implementation:** `utils/generateToken.js`

**Features:**
- Short-lived access tokens (7 days)
- Long-lived refresh tokens (30 days)
- HTTP-only cookies
- Secure flag in production
- SameSite=strict for CSRF protection

**Token Blacklisting:**
- Tokens invalidated on logout
- Tokens invalidated on password change
- Automatic cleanup of expired tokens

```javascript
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
```

### 8. CORS Configuration

**Implementation:** `server.js`

**Features:**
- Specific origin whitelist in production
- Credentials allowed for cookies
- Preflight request handling

```javascript
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'https://your-domain.com',
  credentials: true,
};
```

### 9. Request Size Limits

**Implementation:** `server.js`

```javascript
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
```

**Protection Against:**
- Payload too large attacks
- Memory exhaustion
- Server overload

---

## Frontend Security

### 1. XSS Protection with DOMPurify

**Implementation:** `utils/sanitize.js`

**Features:**
- Sanitize all user-generated content
- Remove malicious scripts
- Whitelist safe HTML tags
- Escape special characters

**Usage:**
```javascript
import { sanitizeHtml, sanitizeText } from './utils/sanitize';

const safeHtml = sanitizeHtml(userContent);
const plainText = sanitizeText(userInput);
```

### 2. HTTP-Only Cookies

**Implementation:** Backend sets cookies, frontend reads automatically

**Benefits:**
- Not accessible via JavaScript
- Prevents XSS token theft
- Automatic inclusion in requests

**Migration from localStorage:**
- Tokens stored in HTTP-only cookies
- No manual token management needed
- More secure than localStorage

### 3. CSRF Protection

**Implementation:** SameSite cookie attribute

```javascript
sameSite: 'strict'
```

**Protection Against:**
- Cross-Site Request Forgery
- Unauthorized actions
- Session hijacking

### 4. Input Validation

**Implementation:** Client-side and server-side validation

**Client-Side:**
- Form validation before submission
- Real-time feedback
- Prevent invalid data submission

**Server-Side:**
- Express-validator middleware
- Sanitization utilities
- Never trust client input

### 5. Environment Variables

**Implementation:** `.env` files, Vite env variables

**Best Practices:**
- Never commit `.env` files
- Use `.env.example` for documentation
- No API keys in frontend code
- Use `import.meta.env` for Vite

```javascript
const API_URL = import.meta.env.VITE_API_URL;
```

### 6. Content Security Policy

**Implementation:** Helmet CSP headers

```javascript
helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'https:'],
  },
});
```

---

## API Security

### 1. API Versioning

**Implementation:** `/api/v1/` prefix

**Benefits:**
- Backward compatibility
- Gradual migration
- Clear deprecation path

### 2. Authentication Required

**Protected Routes:**
- All user data endpoints
- Profile management
- Booking operations
- Skill creation/editing

**Public Routes:**
- Login
- Register
- Public skill browsing
- Public user profiles

### 3. Authorization Checks

**Implementation:** `middleware/auth.js`

**Checks:**
- Valid JWT token
- Token not blacklisted
- User exists and is active
- User has required permissions

### 4. Secure Error Messages

**Implementation:** Error handling middleware

**Best Practices:**
- Generic error messages to clients
- Detailed logs server-side
- No stack traces in production
- No sensitive data in errors

```javascript
...(process.env.NODE_ENV === 'development' && { stack: err.stack })
```

---

## Authentication & Authorization

### 1. Registration Flow

1. Validate input (email, password strength)
2. Sanitize all inputs
3. Check if user exists
4. Hash password with bcrypt
5. Create user
6. Generate access & refresh tokens
7. Set HTTP-only cookies
8. Return user data (no password)

### 2. Login Flow

1. Sanitize email input
2. Find user by email
3. Compare password with bcrypt
4. Generate new tokens
5. Set HTTP-only cookies
6. Return user data

### 3. Logout Flow

1. Verify user is authenticated
2. Add current token to blacklist
3. Clear HTTP-only cookies
4. Return success message

### 4. Token Refresh Flow

1. Extract refresh token from cookie
2. Verify refresh token
3. Check user still exists
4. Generate new access token
5. Set new access token cookie
6. Return new token

### 5. Password Change Flow

1. Verify current password
2. Validate new password strength
3. Hash new password
4. Update user
5. Blacklist old token
6. Generate new tokens
7. Set new cookies

---

## Data Protection

### 1. Database Security

**MongoDB Best Practices:**
- Enable authentication
- Use strong passwords
- Restrict network access
- Regular backups
- Encryption at rest

**Connection String Security:**
```
mongodb+srv://username:password@cluster.mongodb.net/
```

- Store in environment variables
- Never commit to version control
- Use MongoDB Atlas for managed security

### 2. Sensitive Data Handling

**Password:**
- Never stored in plain text
- bcrypt hashing (10 rounds)
- Never logged
- Never returned in API responses
- Select explicitly excluded: `select: false`

**JWT Secrets:**
- Strong, random strings
- Stored in environment variables
- Different secrets for access/refresh tokens
- Rotated periodically

**User Data:**
- Minimal data collection
- GDPR compliance
- Data retention policies
- User data export/deletion

### 3. HTTPS in Production

**Implementation:** Let's Encrypt

**Setup:**
```bash
# Install Certbot
sudo apt-get install certbot

# Generate certificate
sudo certbot certonly --standalone -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

**Express Configuration:**
```javascript
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('/path/to/privkey.pem'),
  cert: fs.readFileSync('/path/to/fullchain.pem'),
};

https.createServer(options, app).listen(443);
```

---

## Security Checklist

### Pre-Deployment

- [ ] All dependencies updated
- [ ] Security audit run (`npm audit`)
- [ ] Environment variables configured
- [ ] HTTPS enabled
- [ ] CORS configured for production
- [ ] Rate limiting enabled
- [ ] Error handling tested
- [ ] Logging configured
- [ ] Database authentication enabled
- [ ] Strong JWT secrets set
- [ ] Password policy enforced
- [ ] Input validation on all endpoints
- [ ] XSS protection enabled
- [ ] CSRF protection enabled
- [ ] SQL/NoSQL injection protection enabled
- [ ] File upload validation (if applicable)
- [ ] API rate limits tested
- [ ] Token blacklist working
- [ ] Refresh token flow tested
- [ ] Logout functionality working

### Post-Deployment

- [ ] Monitor error logs
- [ ] Check rate limit triggers
- [ ] Review access logs
- [ ] Monitor failed login attempts
- [ ] Check for unusual patterns
- [ ] Verify HTTPS working
- [ ] Test CORS from production domain
- [ ] Verify cookies set correctly
- [ ] Test token refresh
- [ ] Test logout across devices

### Regular Maintenance

- [ ] Weekly: Review logs
- [ ] Monthly: Update dependencies
- [ ] Monthly: Run security audit
- [ ] Quarterly: Rotate JWT secrets
- [ ] Quarterly: Review access controls
- [ ] Quarterly: Penetration testing
- [ ] Annually: Full security audit

---

## Incident Response

### 1. Security Breach Detection

**Indicators:**
- Unusual login patterns
- Multiple failed login attempts
- Unexpected API calls
- High rate limit triggers
- Database query anomalies
- Error rate spikes

**Monitoring:**
- Server logs
- Application logs
- Database logs
- Rate limit logs
- Error tracking (Sentry)

### 2. Immediate Response

**Steps:**
1. **Identify** the breach
   - What was compromised?
   - How did it happen?
   - When did it occur?

2. **Contain** the breach
   - Block malicious IPs
   - Revoke compromised tokens
   - Disable affected accounts
   - Take affected services offline if needed

3. **Eradicate** the threat
   - Fix the vulnerability
   - Remove malicious code
   - Clean compromised data

4. **Recover** services
   - Restore from clean backups
   - Deploy security patches
   - Verify system integrity

5. **Notify** affected parties
   - Users (if data compromised)
   - Team members
   - Authorities (if required by law)

### 3. Post-Incident

**Actions:**
- Document the incident
- Analyze root cause
- Update security measures
- Train team on prevention
- Review and update policies

---

## Regular Security Audits

### 1. Automated Audits

**npm audit:**
```bash
npm audit
npm audit fix
```

**Dependency scanning:**
- Dependabot (GitHub)
- Snyk
- WhiteSource

### 2. Manual Code Review

**Focus Areas:**
- Authentication logic
- Authorization checks
- Input validation
- SQL/NoSQL queries
- File operations
- API endpoints
- Error handling

### 3. Penetration Testing

**Tools:**
- OWASP ZAP
- Burp Suite
- Metasploit
- Nmap

**Test For:**
- SQL/NoSQL injection
- XSS vulnerabilities
- CSRF attacks
- Authentication bypass
- Authorization flaws
- Session management issues

### 4. Security Headers Check

**Tool:** securityheaders.com

**Check:**
- Content-Security-Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security
- X-XSS-Protection

---

## Security Contacts

### Reporting Security Issues

**Email:** security@skillswap.com (replace with actual email)

**What to Include:**
- Description of vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

**Response Time:**
- Acknowledgment: 24 hours
- Initial assessment: 48 hours
- Fix timeline: Based on severity

### Responsible Disclosure

We appreciate security researchers who:
- Report vulnerabilities privately
- Allow time for fixes before public disclosure
- Do not exploit vulnerabilities
- Do not access user data

---

## Additional Resources

### Security Best Practices

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)

### Security Tools

- [Helmet.js](https://helmetjs.github.io/)
- [DOMPurify](https://github.com/cure53/DOMPurify)
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js)
- [express-rate-limit](https://github.com/nfriedly/express-rate-limit)

### Compliance

- GDPR (if serving EU users)
- CCPA (if serving California users)
- PCI DSS (if handling payments)
- HIPAA (if handling health data)

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-10-23 | Initial security implementation |

---

**Last Updated:** October 23, 2025  
**Next Review:** January 23, 2026
