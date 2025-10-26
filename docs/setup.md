# Setup Guide

Complete guide to setting up SkillSwap Network on your local machine.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Verification](#verification)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

1. **Node.js** (v16 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **MongoDB** (v6 or higher)
   - Download: https://www.mongodb.com/try/download/community
   - Verify: `mongosh --version`

3. **Redis** (latest)
   - Download: https://redis.io/download
   - Or use Docker: `docker run -d -p 6379:6379 redis`
   - Verify: `redis-cli ping` (should return "PONG")

4. **Git**
   - Download: https://git-scm.com/downloads
   - Verify: `git --version`

### Optional Software

- **Docker** - For containerized Redis
- **Postman** - For API testing
- **MongoDB Compass** - GUI for MongoDB

---

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/skillswap.git
cd skillswap
```

### 2. Install Server Dependencies

```bash
cd server
npm install
```

**Dependencies installed:**
- express - Web framework
- mongoose - MongoDB ODM
- jsonwebtoken - Authentication
- bcryptjs - Password hashing
- nodemailer - Email sending
- bull - Job queue
- winston - Logging
- socket.io - WebSockets
- agora-access-token - Video calling
- And more...

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

**Dependencies installed:**
- react - UI library
- react-router-dom - Routing
- axios - HTTP client
- tailwindcss - Styling
- socket.io-client - WebSocket client
- recharts - Charts
- And more...

---

## Configuration

### 1. Server Configuration

Create `.env` file in `/server`:

```bash
cd server
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/skillswap

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
EMAIL_FROM_NAME=SkillSwap Network
EMAIL_FROM_ADDRESS=noreply@skillswap.com

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Agora (Video Calling)
AGORA_APP_ID=your-agora-app-id
AGORA_APP_CERTIFICATE=your-agora-certificate

# OpenAI (Optional - for AI matching)
OPENAI_API_KEY=your-openai-api-key

# Client URL
CLIENT_URL=http://localhost:3000

# Logging
LOG_LEVEL=info

# Sentry (Optional - Error tracking)
SENTRY_DSN=your-sentry-dsn
```

### 2. Frontend Configuration

Create `.env` file in `/frontend`:

```bash
cd ../frontend
cp .env.example .env
```

Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXXXX
REACT_APP_VAPID_PUBLIC_KEY=your-vapid-public-key
```

### 3. Gmail App Password Setup

If using Gmail for emails:

1. Go to Google Account → Security
2. Enable 2-Factor Authentication
3. Go to App passwords
4. Select "Mail" and "Other (Custom name)"
5. Copy the 16-character password
6. Paste into `SMTP_PASS` in `.env`

### 4. Agora Setup

For video calling:

1. Sign up at https://www.agora.io/
2. Create a new project
3. Get App ID and Certificate
4. Add to `.env`

---

## Database Setup

### 1. Start MongoDB

**Windows:**
```bash
# MongoDB should start automatically
# Or manually: mongod
```

**Mac/Linux:**
```bash
brew services start mongodb-community
# Or: sudo systemctl start mongod
```

### 2. Verify Connection

```bash
mongosh
# Should connect to MongoDB shell
```

### 3. Seed Database (Optional)

```bash
cd server
npm run seed
```

This will create:
- Sample users
- Sample skills
- Achievement definitions
- Sample sessions

---

## Running the Application

### Option 1: Run Separately

**Terminal 1 - Start Redis:**
```bash
# Using Docker
docker run -d -p 6379:6379 redis

# Or if installed locally
redis-server
```

**Terminal 2 - Start Backend:**
```bash
cd server
npm run dev
```

Server will start on http://localhost:5000

**Terminal 3 - Start Frontend:**
```bash
cd frontend
npm start
```

Frontend will start on http://localhost:3000

### Option 2: Use Concurrently (from root)

```bash
npm install -g concurrently
concurrently "cd server && npm run dev" "cd frontend && npm start"
```

---

## Verification

### 1. Check Server Health

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2025-10-26T12:30:00.000Z"
}
```

### 2. Check Database Connection

Server logs should show:
```
MongoDB connected successfully
```

### 3. Check Redis Connection

Server logs should show:
```
Redis connected successfully
```

### 4. Check Frontend

Open http://localhost:3000 in your browser.
You should see the SkillSwap home page.

### 5. Test Registration

1. Go to http://localhost:3000/register
2. Create a new account
3. Check your email for verification link
4. Verify your account

### 6. Check Email Queue

```bash
# In Redis CLI
redis-cli
KEYS *
# Should show email queue keys
```

---

## Troubleshooting

### MongoDB Connection Error

**Problem:** `MongooseServerSelectionError: connect ECONNREFUSED`

**Solution:**
```bash
# Check if MongoDB is running
mongosh

# If not, start it
# Windows: Start MongoDB service
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Redis Connection Error

**Problem:** `Error: Redis connection to localhost:6379 failed`

**Solution:**
```bash
# Check if Redis is running
redis-cli ping

# If not, start it
# Docker: docker run -d -p 6379:6379 redis
# Local: redis-server
```

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Find and kill process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

### Email Not Sending

**Problem:** Emails not being sent

**Solution:**
1. Check SMTP credentials in `.env`
2. For Gmail, use App Password (not regular password)
3. Check Redis is running (email queue requires Redis)
4. Check logs: `tail -f server/logs/error.log`

### Frontend Not Loading

**Problem:** Blank page or errors

**Solution:**
```bash
# Clear cache and rebuild
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

### Service Worker Issues

**Problem:** Service worker not registering

**Solution:**
- Service workers only work on HTTPS (except localhost)
- Clear browser cache
- Check browser console for errors
- Unregister old service workers in DevTools

---

## Next Steps

After successful setup:

1. **Explore the Platform**
   - Create your profile
   - Add skills you can teach
   - Find matches
   - Book a session

2. **Read Documentation**
   - [User Guide](./user-guide.md)
   - [API Documentation](./api.md)
   - [Architecture](./architecture.md)

3. **Start Development**
   - [Developer Guide](./developer-guide.md)
   - [Contributing Guidelines](../CONTRIBUTING.md)

---

## Support

If you encounter issues:

1. Check [Troubleshooting Guide](./troubleshooting.md)
2. Search [GitHub Issues](https://github.com/yourusername/skillswap/issues)
3. Create a new issue with details
4. Join our Discord community

---

**Setup complete! Happy coding! 🎉**
