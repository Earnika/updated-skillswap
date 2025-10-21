# SkillSwap Network 🔄

A time-barter platform where users exchange skills using time credits instead of money. Built with the MERN stack (MongoDB, Express, React, Node.js).

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Contributing](#contributing)

## ✨ Features

- **User Authentication**: Secure registration and login with JWT
- **Skill Management**: Create, update, and delete skill offerings
- **Time Credits System**: 1 credit = 1 hour of skill sharing
- **Booking System**: Request and manage skill exchange sessions
- **Rating & Reviews**: Build reputation through peer reviews
- **Search & Filter**: Find skills by category, level, and keywords
- **Responsive Design**: Beautiful UI with Tailwind CSS
- **Real-time Updates**: Track bookings and credit balance

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## 📁 Project Structure

```
skillswap-network/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── skillController.js
│   │   └── bookingController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Skill.js
│   │   └── Booking.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── skillRoutes.js
│   │   └── bookingRoutes.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── PrivateRoute.jsx
    │   │   └── SkillCard.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Skills.jsx
    │   │   ├── SkillDetail.jsx
    │   │   ├── CreateSkill.jsx
    │   │   ├── Bookings.jsx
    │   │   └── Profile.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   ├── skillService.js
    │   │   └── bookingService.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v5 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** - Comes with Node.js
- **Git** - [Download](https://git-scm.com/)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd skillswap-network
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file from example
copy .env.example .env

# Edit .env file with your configuration
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd ../frontend

# Install dependencies
npm install

# Create .env file from example
copy .env.example .env
```

## ⚙️ Configuration

### Backend Configuration

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillswap_network
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

**Important**: 
- Change `JWT_SECRET` to a strong, random string in production
- Update `MONGODB_URI` if using MongoDB Atlas or different connection

### Frontend Configuration

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## 🏃 Running the Application

### Start MongoDB

Make sure MongoDB is running on your system:

```bash
# Windows (if installed as service)
net start MongoDB

# macOS/Linux
mongod
```

### Start Backend Server

```bash
# From backend directory
cd backend

# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

Backend will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
# From frontend directory (in a new terminal)
cd frontend

# Start Vite dev server
npm run dev
```

Frontend will run on `http://localhost:3000`

### Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "location": "New York, USA",
  "bio": "Passionate developer"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe",
  "bio": "Updated bio",
  "location": "San Francisco, USA"
}
```

### Skill Endpoints

#### Get All Skills
```http
GET /api/skills?search=react&category=Programming&level=Intermediate
```

#### Get Skill by ID
```http
GET /api/skills/:id
```

#### Create Skill
```http
POST /api/skills
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Web Development with React",
  "description": "Learn modern React development",
  "category": "Programming",
  "timePerSession": 60,
  "level": "Intermediate",
  "tags": ["react", "javascript", "frontend"]
}
```

#### Update Skill
```http
PUT /api/skills/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "description": "Updated description"
}
```

#### Delete Skill
```http
DELETE /api/skills/:id
Authorization: Bearer <token>
```

### Booking Endpoints

#### Create Booking
```http
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "skillId": "skill_id_here",
  "scheduledDate": "2024-12-25T10:00:00Z",
  "duration": 60,
  "notes": "Looking forward to learning!"
}
```

#### Get My Bookings
```http
GET /api/bookings?type=requested&status=pending
Authorization: Bearer <token>
```

#### Update Booking Status
```http
PUT /api/bookings/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "confirmed"
}
```

#### Add Review
```http
POST /api/bookings/:id/review
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5,
  "comment": "Great session!"
}
```

### User Endpoints

#### Get All Users
```http
GET /api/users?search=john&location=New York
```

#### Get User by ID
```http
GET /api/users/:id
```

## 🎯 Usage Guide

### For New Users

1. **Register**: Create an account (you'll get 10 free time credits)
2. **Add Skills**: Share what you can teach
3. **Browse Skills**: Find skills you want to learn
4. **Book Sessions**: Request sessions using your time credits
5. **Earn Credits**: Complete sessions as a provider to earn credits
6. **Build Reputation**: Get reviews and ratings

### Time Credits System

- New users start with **10 time credits**
- **1 credit = 1 hour** of skill sharing
- Earn credits by teaching others
- Spend credits to learn from others
- Credits are transferred when sessions are marked complete

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Protected API routes
- Input validation with express-validator
- CORS configuration
- Environment variable protection

## 🎨 UI Features

- Responsive design (mobile, tablet, desktop)
- Modern and clean interface
- Smooth animations and transitions
- Loading states and error handling
- Toast notifications
- Form validation

## 🧪 Testing

```bash
# Backend tests (when implemented)
cd backend
npm test

# Frontend tests (when implemented)
cd frontend
npm test
```

## 📝 Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Environment (development/production)

### Frontend (.env)
- `VITE_API_URL` - Backend API URL

## 🚢 Deployment

### Backend Deployment (Heroku/Railway/Render)

1. Set environment variables
2. Ensure MongoDB is accessible
3. Deploy using platform-specific instructions

### Frontend Deployment (Vercel/Netlify)

1. Build the project: `npm run build`
2. Deploy the `dist` folder
3. Set environment variables

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify network access (if using MongoDB Atlas)

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### CORS Errors
- Ensure backend CORS is configured correctly
- Check API URL in frontend `.env`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- MERN Stack Community
- Tailwind CSS
- Lucide Icons
- All contributors

## 📞 Support

For support, email support@skillswap.com or open an issue in the repository.

---

**Happy Skill Swapping! 🎓✨**
