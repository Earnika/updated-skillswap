# SkillSwap Network - System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                         │
│                    (React + Vite + Tailwind)                 │
│                                                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Home   │  │  Skills  │  │Dashboard │  │ Bookings │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           React Router (Navigation)                   │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         AuthContext (Global State)                    │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ HTTP/HTTPS (Axios)
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                      API GATEWAY LAYER                       │
│                    (Express Middleware)                      │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  CORS │ Body Parser │ JWT Auth │ Validation          │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                    │
│                         (Controllers)                        │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    Auth      │  │    Skill     │  │   Booking    │      │
│  │ Controller   │  │  Controller  │  │  Controller  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                               │
│  ┌──────────────┐                                            │
│  │    User      │                                            │
│  │ Controller   │                                            │
│  └──────────────┘                                            │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ Mongoose ODM
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                       DATA ACCESS LAYER                      │
│                      (Mongoose Models)                       │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │     User     │  │    Skill     │  │   Booking    │      │
│  │    Model     │  │    Model     │  │    Model     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ MongoDB Driver
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                      DATABASE LAYER                          │
│                         (MongoDB)                            │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    users     │  │    skills    │  │   bookings   │      │
│  │ Collection   │  │  Collection  │  │  Collection  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Request Flow Diagram

### Authentication Flow

```
User Action: Register/Login
        │
        ▼
┌─────────────────┐
│  Login Page     │
│  (React Form)   │
└────────┬────────┘
         │ Submit Credentials
         ▼
┌─────────────────┐
│  authService    │
│  (API Call)     │
└────────┬────────┘
         │ POST /api/auth/login
         ▼
┌─────────────────┐
│  Express Server │
│  (Middleware)   │
└────────┬────────┘
         │ Validate Input
         ▼
┌─────────────────┐
│ authController  │
│  (Business)     │
└────────┬────────┘
         │ Query Database
         ▼
┌─────────────────┐
│   User Model    │
│  (Mongoose)     │
└────────┬────────┘
         │ Find User
         ▼
┌─────────────────┐
│    MongoDB      │
│   (Database)    │
└────────┬────────┘
         │ Return User Data
         ▼
┌─────────────────┐
│ authController  │
│ Compare Password│
│ Generate JWT    │
└────────┬────────┘
         │ Return Token + User
         ▼
┌─────────────────┐
│  authService    │
│ Store in        │
│ localStorage    │
└────────┬────────┘
         │ Update Context
         ▼
┌─────────────────┐
│  AuthContext    │
│  (Global State) │
└────────┬────────┘
         │ Redirect
         ▼
┌─────────────────┐
│   Dashboard     │
│   (Protected)   │
└─────────────────┘
```

### Booking Creation Flow

```
User Action: Book a Skill
        │
        ▼
┌─────────────────┐
│ SkillDetail Page│
│  (Booking Form) │
└────────┬────────┘
         │ Submit Booking Data
         ▼
┌─────────────────┐
│ bookingService  │
│  (API Call)     │
└────────┬────────┘
         │ POST /api/bookings
         │ + JWT Token
         ▼
┌─────────────────┐
│  Auth Middleware│
│  (Verify JWT)   │
└────────┬────────┘
         │ Token Valid
         ▼
┌─────────────────┐
│ Validation      │
│ Middleware      │
└────────┬────────┘
         │ Input Valid
         ▼
┌─────────────────┐
│bookingController│
│ (Business Logic)│
└────────┬────────┘
         │ 1. Get Skill
         ▼
┌─────────────────┐
│   Skill Model   │
│  (Find Skill)   │
└────────┬────────┘
         │ 2. Check Credits
         ▼
┌─────────────────┐
│   User Model    │
│ (Check Balance) │
└────────┬────────┘
         │ 3. Create Booking
         ▼
┌─────────────────┐
│  Booking Model  │
│ (Save Booking)  │
└────────┬────────┘
         │ 4. Return Success
         ▼
┌─────────────────┐
│ bookingService  │
│ (Update UI)     │
└────────┬────────┘
         │ Navigate
         ▼
┌─────────────────┐
│  Bookings Page  │
│ (Show Booking)  │
└─────────────────┘
```

## 🗂️ Component Architecture

### Frontend Component Tree

```
App
│
├── Navbar (Global)
│   ├── Logo
│   ├── Navigation Links
│   ├── User Menu (if authenticated)
│   └── Mobile Menu Toggle
│
└── Router
    │
    ├── Public Routes
    │   ├── Home
    │   │   ├── Hero Section
    │   │   ├── Features Section
    │   │   ├── Stats Section
    │   │   └── CTA Section
    │   │
    │   ├── Login
    │   │   └── Login Form
    │   │
    │   ├── Register
    │   │   └── Registration Form
    │   │
    │   ├── Skills
    │   │   ├── Search Bar
    │   │   ├── Filters (Category, Level)
    │   │   └── SkillCard[] (Grid)
    │   │
    │   └── SkillDetail
    │       ├── Skill Info
    │       ├── Provider Info
    │       └── Booking Form
    │
    └── Protected Routes (PrivateRoute Wrapper)
        │
        ├── Dashboard
        │   ├── Welcome Section
        │   ├── Stats Cards (Credits, Skills, Rating)
        │   ├── Quick Actions
        │   └── My Skills Grid
        │
        ├── CreateSkill
        │   └── Skill Form
        │
        ├── Bookings
        │   ├── Filters (Type, Status)
        │   └── Booking Cards[]
        │
        └── Profile
            ├── Profile Card
            └── Edit Form
```

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      SECURITY LAYERS                         │
└─────────────────────────────────────────────────────────────┘

Layer 1: Client-Side
├── Input Validation (React Forms)
├── Route Protection (PrivateRoute)
└── Token Storage (localStorage)

Layer 2: Network
├── HTTPS (Production)
├── CORS Configuration
└── API Request Headers

Layer 3: API Gateway
├── JWT Verification (auth middleware)
├── Request Validation (express-validator)
└── Rate Limiting (optional)

Layer 4: Business Logic
├── Authorization Checks
├── Ownership Verification
└── Credit Balance Validation

Layer 5: Data Access
├── Mongoose Schema Validation
├── Password Hashing (bcryptjs)
└── Secure Queries

Layer 6: Database
├── MongoDB Authentication
├── Network Restrictions
└── Backup Strategy
```

## 💾 Data Model Relationships

```
┌─────────────────┐
│      User       │
│─────────────────│
│ _id             │◄────┐
│ name            │     │
│ email           │     │ One-to-Many
│ password        │     │ (Provider)
│ timeCredits     │     │
│ skillsOffered[] │─────┤
│ rating          │     │
└─────────────────┘     │
         │              │
         │ One-to-Many  │
         │ (Requester)  │
         │              │
         ▼              │
┌─────────────────┐     │
│    Booking      │     │
│─────────────────│     │
│ _id             │     │
│ skill           │─────┤
│ provider        │─────┘
│ requester       │─────┐
│ scheduledDate   │     │
│ duration        │     │ References
│ creditsUsed     │     │ User
│ status          │     │
│ review          │     │
└─────────────────┘     │
         │              │
         │ Many-to-One  │
         │              │
         ▼              │
┌─────────────────┐     │
│     Skill       │     │
│─────────────────│     │
│ _id             │     │
│ title           │     │
│ description     │     │
│ category        │     │
│ provider        │─────┘
│ timePerSession  │
│ level           │
│ rating          │
└─────────────────┘
```

## 🔄 State Management Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    STATE MANAGEMENT                          │
└─────────────────────────────────────────────────────────────┘

Global State (AuthContext)
├── user (current user object)
├── isAuthenticated (boolean)
├── loading (boolean)
└── Functions:
    ├── login()
    ├── register()
    ├── logout()
    └── updateUser()

Component State (useState)
├── Form Data
├── Loading States
├── Error Messages
├── Success Messages
└── Local UI State

Server State (API Responses)
├── Skills List
├── Bookings List
├── User Profile
└── Skill Details

Persistent State (localStorage)
├── JWT Token
└── User Object (cached)
```

## 🌐 API Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      API STRUCTURE                           │
└─────────────────────────────────────────────────────────────┘

/api
│
├── /auth (Authentication)
│   ├── POST   /register      (Public)
│   ├── POST   /login         (Public)
│   ├── GET    /me            (Protected)
│   └── PUT    /profile       (Protected)
│
├── /users (User Management)
│   ├── GET    /              (Public)
│   ├── GET    /:id           (Public)
│   └── GET    /:id/credits   (Protected)
│
├── /skills (Skill Management)
│   ├── GET    /              (Public)
│   ├── POST   /              (Protected)
│   ├── GET    /:id           (Public)
│   ├── PUT    /:id           (Protected - Owner)
│   ├── DELETE /:id           (Protected - Owner)
│   └── GET    /provider/:id  (Public)
│
└── /bookings (Booking Management)
    ├── GET    /              (Protected)
    ├── POST   /              (Protected)
    ├── GET    /:id           (Protected)
    ├── PUT    /:id/status    (Protected - Involved)
    └── POST   /:id/review    (Protected - Requester)
```

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   PRODUCTION DEPLOYMENT                      │
└─────────────────────────────────────────────────────────────┘

Frontend (Vercel/Netlify)
├── Build: npm run build
├── Output: dist/ folder
├── CDN Distribution
└── Environment Variables

Backend (Heroku/Railway/Render)
├── Node.js Runtime
├── Process: npm start
├── Environment Variables
└── MongoDB Connection

Database (MongoDB Atlas)
├── Cloud Hosted
├── Automatic Backups
├── Scalable
└── Secure Connection

CDN (Optional)
├── Static Assets
├── Images
└── Fonts
```

## 📊 Performance Optimization

```
Frontend Optimizations
├── Code Splitting (React.lazy)
├── Image Optimization
├── Lazy Loading
├── Memoization (useMemo, useCallback)
└── Build Minification (Vite)

Backend Optimizations
├── Database Indexing
├── Query Optimization
├── Caching (Redis - optional)
├── Pagination
└── Compression Middleware

Database Optimizations
├── Indexes on frequently queried fields
├── Compound Indexes
├── Text Search Indexes
└── Connection Pooling
```

## 🔍 Monitoring & Logging

```
Application Monitoring
├── Error Tracking
├── Performance Metrics
├── User Analytics
└── API Response Times

Logging Strategy
├── Console Logs (Development)
├── File Logs (Production)
├── Error Logs
└── Access Logs

Health Checks
├── Database Connection
├── API Endpoints
├── Server Status
└── Memory Usage
```

---

**This architecture provides a scalable, maintainable, and secure foundation for the SkillSwap Network application.** 🏗️
