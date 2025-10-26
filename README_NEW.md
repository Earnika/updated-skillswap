# 🎓 SkillSwap Network

<div align="center">

![SkillSwap Logo](https://via.placeholder.com/200x200?text=SkillSwap)

**Connect. Learn. Teach. Grow.**

A modern skill exchange platform connecting learners and teachers worldwide.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6+-green.svg)](https://www.mongodb.com/)

[Live Demo](#) | [Documentation](./docs) | [Report Bug](https://github.com/yourusername/skillswap/issues) | [Request Feature](https://github.com/yourusername/skillswap/issues)

</div>

---

## 📖 Table of Contents

- [About](#about)
- [Key Features](#key-features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

---

## 🌟 About

**SkillSwap Network** is a comprehensive skill exchange platform that connects people who want to learn with those who want to teach. Built with the MERN stack, it features real-time video sessions, gamification, PWA capabilities, and a sophisticated matching algorithm.

### Why SkillSwap?

- 🎯 **Smart Matching** - AI-powered algorithm finds perfect learning partners
- 💰 **Credit System** - Fair exchange using skill credits
- 🏆 **Gamification** - Achievements, levels, and leaderboards
- 📱 **Mobile-First** - PWA with offline support
- 🎥 **Video Sessions** - Built-in video calling with Agora
- 📊 **Analytics** - Track your learning journey
- 📧 **Smart Notifications** - Email and in-app notifications

---

## ✨ Key Features

### For Learners
- 🔍 **Discover Skills** - Browse thousands of skills and expert teachers
- 🎯 **Perfect Matches** - Get matched with compatible learning partners
- 📅 **Easy Booking** - Schedule sessions at your convenience
- 🎥 **Video Learning** - High-quality video sessions
- ⭐ **Reviews & Ratings** - Make informed decisions
- 🏆 **Track Progress** - Achievements and statistics

### For Teachers
- 📚 **Share Knowledge** - Teach what you love
- 💳 **Earn Credits** - Get rewarded for teaching
- 📊 **Build Reputation** - Grow your teaching profile
- 🎖️ **Achievements** - Unlock badges and levels
- 📈 **Analytics** - Track your impact

### Platform Features
- 🔐 **Secure Authentication** - JWT-based auth with email verification
- 💬 **Real-time Messaging** - Chat with your learning partners
- 🔔 **Smart Notifications** - Stay updated on sessions and matches
- 📱 **Progressive Web App** - Install on any device, works offline
- 🌐 **Responsive Design** - Perfect on mobile, tablet, and desktop
- 🎮 **Gamification** - Points, levels, streaks, and leaderboards
- 📊 **Comprehensive Analytics** - Insights into platform usage
- 📧 **Email System** - Professional email notifications

---

## 📸 Screenshots

<div align="center">

### Home Page
![Home Page](https://via.placeholder.com/800x400?text=Home+Page)

### Matches Dashboard
![Matches](https://via.placeholder.com/800x400?text=Matches+Dashboard)

### Video Session
![Video Session](https://via.placeholder.com/800x400?text=Video+Session)

### Achievements
![Achievements](https://via.placeholder.com/800x400?text=Achievements)

</div>

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - HTTP client
- **Socket.io Client** - Real-time communication
- **Recharts** - Data visualization
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Socket.io** - WebSockets
- **Agora** - Video calling
- **Nodemailer** - Email sending
- **Bull** - Job queue
- **Winston** - Logging

### DevOps & Tools
- **Redis** - Caching & queue
- **Docker** - Containerization
- **Git** - Version control
- **ESLint** - Code linting
- **Prettier** - Code formatting

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 16+ ([Download](https://nodejs.org/))
- **MongoDB** 6+ ([Download](https://www.mongodb.com/try/download/community))
- **Redis** ([Download](https://redis.io/download) or use Docker)
- **Git** ([Download](https://git-scm.com/downloads))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/skillswap.git
   cd skillswap
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Set up environment variables**
   ```bash
   cd ../server
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Start Redis** (using Docker)
   ```bash
   docker run -d -p 6379:6379 redis
   ```

6. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running
   mongosh  # Test connection
   ```

7. **Seed the database** (optional)
   ```bash
   cd server
   npm run seed
   ```

8. **Start the development servers**

   Terminal 1 - Backend:
   ```bash
   cd server
   npm run dev
   ```

   Terminal 2 - Frontend:
   ```bash
   cd frontend
   npm start
   ```

9. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Docs: http://localhost:5000/api/docs

---

## 📁 Project Structure

```
skillswap/
├── server/                    # Backend (Node.js/Express)
│   ├── config/               # Configuration files
│   │   ├── db.js            # MongoDB connection
│   │   ├── redis.js         # Redis connection
│   │   └── email.js         # Email configuration
│   ├── controllers/          # Route controllers
│   ├── middleware/           # Custom middleware
│   ├── models/              # Mongoose models
│   ├── routes/              # API routes
│   ├── services/            # Business logic
│   ├── utils/               # Utility functions
│   ├── queues/              # Bull queues
│   ├── jobs/                # Cron jobs
│   ├── templates/           # Email templates
│   ├── logs/                # Log files
│   ├── .env.example         # Environment variables template
│   ├── server.js            # Entry point
│   └── package.json
│
├── frontend/                 # Frontend (React/Vite)
│   ├── public/              # Static files
│   │   ├── sw.js           # Service worker
│   │   ├── manifest.json   # PWA manifest
│   │   └── offline.html    # Offline page
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   ├── .env.example        # Environment variables
│   └── package.json
│
├── docs/                    # Documentation
│   ├── setup.md            # Setup guide
│   ├── api.md              # API documentation
│   ├── architecture.md     # System architecture
│   ├── database.md         # Database schema
│   ├── deployment.md       # Deployment guide
│   ├── user-guide.md       # User guide
│   └── troubleshooting.md  # Common issues
│
├── .gitignore
├── README.md               # This file
├── CHANGELOG.md            # Version history
├── LICENSE                 # MIT License
├── CODE_OF_CONDUCT.md      # Code of conduct
└── CONTRIBUTING.md         # Contributing guidelines
```

---

## 📚 Documentation

Comprehensive documentation is available in the `/docs` folder:

- **[Setup Guide](./docs/setup.md)** - Detailed installation and configuration
- **[API Documentation](./docs/api.md)** - Complete API reference
- **[Architecture](./docs/architecture.md)** - System design and architecture
- **[Database Schema](./docs/database.md)** - Database models and relationships
- **[Deployment Guide](./docs/deployment.md)** - Production deployment
- **[User Guide](./docs/user-guide.md)** - How to use the platform
- **[Developer Guide](./docs/developer-guide.md)** - Development workflow
- **[Troubleshooting](./docs/troubleshooting.md)** - Common issues and solutions

### Feature Documentation

- **[Gamification](./GAMIFICATION_IMPLEMENTATION_SUMMARY.md)** - Achievements, points, levels
- **[PWA & Mobile](./PWA_IMPLEMENTATION_SUMMARY.md)** - Progressive Web App features
- **[Analytics](./ANALYTICS_IMPLEMENTATION_SUMMARY.md)** - Monitoring and analytics
- **[Email System](./EMAIL_SYSTEM_IMPLEMENTATION_SUMMARY.md)** - Email notifications

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](./CONTRIBUTING.md) for details.

### How to Contribute

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Workflow

```bash
# 1. Create a new branch
git checkout -b feature/your-feature

# 2. Make your changes and test
npm test

# 3. Commit with conventional commits
git commit -m "feat: add amazing feature"

# 4. Push and create PR
git push origin feature/your-feature
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- path/to/test.js
```

---

## 🚢 Deployment

### Production Build

```bash
# Build frontend
cd frontend
npm run build

# Start production server
cd ../server
npm start
```

### Deployment Platforms

- **Frontend**: Vercel, Netlify, GitHub Pages
- **Backend**: Heroku, Railway, DigitalOcean, AWS
- **Database**: MongoDB Atlas, AWS DocumentDB

See [Deployment Guide](./docs/deployment.md) for detailed instructions.

---

## 📝 Environment Variables

### Server (.env)

```env
# Server
PORT=5000
NODE_ENV=production

# Database
MONGO_URI=mongodb://localhost:27017/skillswap

# Authentication
JWT_SECRET=your-secret-key

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Agora (Video)
AGORA_APP_ID=your-app-id
AGORA_APP_CERTIFICATE=your-certificate

# Client URL
CLIENT_URL=http://localhost:3000
```

### Frontend (.env)

```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

---

## 📊 Features Roadmap

### ✅ Completed
- [x] User authentication & profiles
- [x] Skill matching algorithm
- [x] Session booking & management
- [x] Video calling integration
- [x] Real-time messaging
- [x] Review & rating system
- [x] Gamification system
- [x] PWA & offline support
- [x] Analytics & monitoring
- [x] Email notification system

### 🚧 In Progress
- [ ] Payment integration
- [ ] Mobile app (React Native)
- [ ] Advanced search filters

### 📋 Planned
- [ ] Group sessions/workshops
- [ ] Skill certification
- [ ] Social features
- [ ] Multi-language support
- [ ] Content management system
- [ ] A/B testing framework

---

## 🐛 Known Issues

See [Issues](https://github.com/yourusername/skillswap/issues) for a list of known issues and feature requests.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 👥 Team

- **Your Name** - *Initial work* - [GitHub](https://github.com/yourusername)

See also the list of [contributors](https://github.com/yourusername/skillswap/contributors) who participated in this project.

---

## 🙏 Acknowledgments

- [Agora.io](https://www.agora.io/) for video calling SDK
- [MongoDB](https://www.mongodb.com/) for database
- [Tailwind CSS](https://tailwindcss.com/) for styling
- All contributors and supporters

---

## 📞 Contact

- **Project Link**: [https://github.com/yourusername/skillswap](https://github.com/yourusername/skillswap)
- **Email**: your.email@example.com
- **Twitter**: [@yourhandle](https://twitter.com/yourhandle)

---

## ⭐ Show Your Support

Give a ⭐️ if this project helped you!

---

<div align="center">

Made with ❤️ by the SkillSwap Team

[Back to Top](#-skillswap-network)

</div>
