# SkillSwap Network - Backend

Backend API for SkillSwap Network built with Node.js, Express, and MongoDB.

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Configuration

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillswap_network
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### Run Development Server

```bash
npm run dev
```

### Run Production Server

```bash
npm start
```

## 📁 Project Structure

```
backend/
├── config/          # Database configuration
├── controllers/     # Request handlers
├── middleware/      # Custom middleware (auth, validation)
├── models/          # Mongoose schemas
├── routes/          # API routes
├── utils/           # Helper functions
└── server.js        # Entry point
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)
- `PUT /api/auth/profile` - Update profile (Protected)

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/:id/credits` - Get user credits (Protected)

### Skills
- `GET /api/skills` - Get all skills
- `POST /api/skills` - Create skill (Protected)
- `GET /api/skills/:id` - Get skill by ID
- `PUT /api/skills/:id` - Update skill (Protected)
- `DELETE /api/skills/:id` - Delete skill (Protected)
- `GET /api/skills/provider/:userId` - Get skills by provider

### Bookings
- `GET /api/bookings` - Get user bookings (Protected)
- `POST /api/bookings` - Create booking (Protected)
- `GET /api/bookings/:id` - Get booking by ID (Protected)
- `PUT /api/bookings/:id/status` - Update booking status (Protected)
- `POST /api/bookings/:id/review` - Add review (Protected)

## 🔒 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## 🗄️ Database Models

### User
- name, email, password
- avatar, bio, location
- timeCredits, rating, reviewCount
- skillsOffered, skillsWanted

### Skill
- title, description, category
- provider, timePerSession
- availability, tags, level
- rating, reviewCount

### Booking
- skill, provider, requester
- scheduledDate, duration, creditsUsed
- status, meetingLink, notes
- review (rating, comment)

## 🛡️ Security

- Password hashing with bcryptjs
- JWT authentication
- Input validation with express-validator
- CORS enabled
- Environment variables for sensitive data

## 📝 Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

## 🐛 Error Handling

All errors return JSON with the following structure:

```json
{
  "success": false,
  "message": "Error message here"
}
```

## 📊 Response Format

Success responses follow this structure:

```json
{
  "success": true,
  "message": "Success message",
  "data": { ... }
}
```
