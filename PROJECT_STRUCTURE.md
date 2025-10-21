# SkillSwap Network - Complete Project Structure

## 📂 Full Directory Tree

```
skillswap-network/
│
├── backend/                          # Node.js + Express Backend
│   ├── config/                       # Configuration files
│   │   └── db.js                     # MongoDB connection setup
│   │
│   ├── controllers/                  # Business logic handlers
│   │   ├── authController.js         # Authentication logic (register, login, profile)
│   │   ├── userController.js         # User management (get users, credits)
│   │   ├── skillController.js        # Skill CRUD operations
│   │   └── bookingController.js      # Booking management & reviews
│   │
│   ├── middleware/                   # Custom middleware
│   │   ├── auth.js                   # JWT authentication & authorization
│   │   └── validation.js             # Request validation handler
│   │
│   ├── models/                       # Mongoose schemas
│   │   ├── User.js                   # User schema (auth, credits, profile)
│   │   ├── Skill.js                  # Skill schema (offerings, categories)
│   │   └── Booking.js                # Booking schema (sessions, reviews)
│   │
│   ├── routes/                       # API route definitions
│   │   ├── authRoutes.js             # /api/auth/* routes
│   │   ├── userRoutes.js             # /api/users/* routes
│   │   ├── skillRoutes.js            # /api/skills/* routes
│   │   └── bookingRoutes.js          # /api/bookings/* routes
│   │
│   ├── utils/                        # Helper utilities
│   │   └── generateToken.js          # JWT token generation
│   │
│   ├── .env.example                  # Environment variables template
│   ├── .gitignore                    # Git ignore rules
│   ├── package.json                  # Dependencies & scripts
│   ├── README.md                     # Backend documentation
│   └── server.js                     # Application entry point
│
├── frontend/                         # React + Vite Frontend
│   ├── public/                       # Static assets
│   │
│   ├── src/                          # Source code
│   │   ├── components/               # Reusable components
│   │   │   ├── Navbar.jsx            # Navigation bar with auth state
│   │   │   ├── PrivateRoute.jsx      # Protected route wrapper
│   │   │   └── SkillCard.jsx         # Skill display card component
│   │   │
│   │   ├── context/                  # React Context API
│   │   │   └── AuthContext.jsx       # Global auth state management
│   │   │
│   │   ├── pages/                    # Page components (routes)
│   │   │   ├── Home.jsx              # Landing page
│   │   │   ├── Login.jsx             # Login page
│   │   │   ├── Register.jsx          # Registration page
│   │   │   ├── Dashboard.jsx         # User dashboard
│   │   │   ├── Skills.jsx            # Browse skills page
│   │   │   ├── SkillDetail.jsx       # Skill details & booking
│   │   │   ├── CreateSkill.jsx       # Add new skill form
│   │   │   ├── Bookings.jsx          # Manage bookings
│   │   │   └── Profile.jsx           # User profile management
│   │   │
│   │   ├── services/                 # API service layer
│   │   │   ├── api.js                # Axios instance with interceptors
│   │   │   ├── authService.js        # Auth API calls
│   │   │   ├── skillService.js       # Skill API calls
│   │   │   └── bookingService.js     # Booking API calls
│   │   │
│   │   ├── utils/                    # Helper functions
│   │   │   └── helpers.js            # Date formatting, validation, etc.
│   │   │
│   │   ├── App.jsx                   # Main app component with routing
│   │   ├── main.jsx                  # React entry point
│   │   └── index.css                 # Global styles + Tailwind
│   │
│   ├── .env.example                  # Environment variables template
│   ├── .gitignore                    # Git ignore rules
│   ├── index.html                    # HTML template
│   ├── package.json                  # Dependencies & scripts
│   ├── postcss.config.js             # PostCSS configuration
│   ├── tailwind.config.js            # Tailwind CSS configuration
│   ├── vite.config.js                # Vite build configuration
│   └── README.md                     # Frontend documentation
│
├── QUICKSTART.md                     # Quick setup guide
├── README_SKILLSWAP.md               # Main project documentation
└── PROJECT_STRUCTURE.md              # This file

```

## 📋 File Descriptions

### Backend Files

#### Configuration
- **config/db.js**: MongoDB connection with error handling and event listeners

#### Controllers
- **authController.js**: User registration, login, profile management, JWT token handling
- **userController.js**: Fetch users, search/filter, get user details and credits
- **skillController.js**: CRUD operations for skills, search, filter by category/level
- **bookingController.js**: Create bookings, manage status, transfer credits, add reviews

#### Middleware
- **auth.js**: JWT verification, protect routes, role-based authorization
- **validation.js**: Express-validator error handling wrapper

#### Models
- **User.js**: User schema with password hashing, credit system, ratings
- **Skill.js**: Skill offerings with categories, availability, ratings
- **Booking.js**: Session bookings with status tracking and reviews

#### Routes
- **authRoutes.js**: Authentication endpoints with validation
- **userRoutes.js**: User-related endpoints
- **skillRoutes.js**: Skill management endpoints
- **bookingRoutes.js**: Booking and review endpoints

#### Utils
- **generateToken.js**: JWT token generation utility

#### Root Files
- **server.js**: Express app setup, middleware, routes, error handling
- **package.json**: Dependencies, scripts (dev, start)
- **.env.example**: Environment variable template
- **.gitignore**: Ignore node_modules, .env, logs

### Frontend Files

#### Components
- **Navbar.jsx**: Responsive navigation with auth state, mobile menu
- **PrivateRoute.jsx**: Route protection wrapper for authenticated users
- **SkillCard.jsx**: Reusable skill display card with provider info

#### Context
- **AuthContext.jsx**: Global authentication state, login/logout functions

#### Pages
- **Home.jsx**: Landing page with hero, features, stats
- **Login.jsx**: Login form with error handling
- **Register.jsx**: Registration form with validation
- **Dashboard.jsx**: User dashboard with stats, quick actions, my skills
- **Skills.jsx**: Browse skills with search and filters
- **SkillDetail.jsx**: Skill details page with booking form
- **CreateSkill.jsx**: Add new skill form with categories
- **Bookings.jsx**: Manage bookings with status updates
- **Profile.jsx**: Edit user profile and preferences

#### Services
- **api.js**: Axios instance with auth interceptors
- **authService.js**: Authentication API calls
- **skillService.js**: Skill management API calls
- **bookingService.js**: Booking management API calls

#### Utils
- **helpers.js**: Date formatting, validation, text utilities

#### Root Files
- **App.jsx**: Main component with React Router setup
- **main.jsx**: React DOM render
- **index.css**: Tailwind directives + custom CSS
- **index.html**: HTML template
- **vite.config.js**: Vite config with proxy
- **tailwind.config.js**: Tailwind theme customization
- **postcss.config.js**: PostCSS plugins
- **package.json**: Dependencies, scripts (dev, build, preview)

## 🔄 Data Flow

### Authentication Flow
```
User → Login Page → authService.login() → API → JWT Token → localStorage → AuthContext → Protected Routes
```

### Skill Browsing Flow
```
User → Skills Page → skillService.getSkills() → API → Skills List → SkillCard Components
```

### Booking Flow
```
User → Skill Detail → Book Form → bookingService.createBooking() → API → Check Credits → Create Booking → Update Credits
```

### Review Flow
```
User → Bookings Page → Add Review → bookingService.addReview() → API → Update Ratings → Recalculate Averages
```

## 🗄️ Database Collections

### users
- Authentication credentials
- Profile information
- Time credits balance
- Skills offered/wanted
- Ratings and reviews

### skills
- Skill details and description
- Provider reference
- Category and level
- Availability schedule
- Ratings and reviews

### bookings
- Skill and user references
- Schedule and duration
- Status tracking
- Credit transactions
- Reviews and ratings

## 🔐 Security Layers

1. **Password Security**: bcryptjs hashing
2. **API Security**: JWT authentication
3. **Route Protection**: Middleware guards
4. **Input Validation**: express-validator
5. **CORS**: Configured origins
6. **Environment Variables**: Sensitive data protection

## 🎨 UI Component Hierarchy

```
App
├── Navbar (always visible)
└── Routes
    ├── Home (public)
    ├── Login (public)
    ├── Register (public)
    ├── Skills (public)
    ├── SkillDetail (public)
    └── Protected Routes
        ├── Dashboard
        ├── CreateSkill
        ├── Bookings
        └── Profile
```

## 📦 Key Dependencies

### Backend
- **express**: Web framework
- **mongoose**: MongoDB ODM
- **jsonwebtoken**: JWT authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation
- **cors**: Cross-origin requests
- **dotenv**: Environment variables

### Frontend
- **react**: UI library
- **react-router-dom**: Routing
- **axios**: HTTP client
- **tailwindcss**: Styling
- **lucide-react**: Icons
- **vite**: Build tool

## 🚀 Build & Deploy Structure

### Development
```
Backend: npm run dev (nodemon)
Frontend: npm run dev (vite)
```

### Production
```
Backend: npm start (node)
Frontend: npm run build → dist/
```

## 📊 API Route Structure

```
/api
├── /auth
│   ├── POST /register
│   ├── POST /login
│   ├── GET /me (protected)
│   └── PUT /profile (protected)
├── /users
│   ├── GET /
│   ├── GET /:id
│   └── GET /:id/credits (protected)
├── /skills
│   ├── GET /
│   ├── POST / (protected)
│   ├── GET /:id
│   ├── PUT /:id (protected)
│   ├── DELETE /:id (protected)
│   └── GET /provider/:userId
└── /bookings
    ├── GET / (protected)
    ├── POST / (protected)
    ├── GET /:id (protected)
    ├── PUT /:id/status (protected)
    └── POST /:id/review (protected)
```

## 🎯 Feature Implementation Map

| Feature | Backend Files | Frontend Files |
|---------|--------------|----------------|
| Authentication | authController, authRoutes, User model | Login, Register, AuthContext |
| Skill Management | skillController, skillRoutes, Skill model | Skills, SkillDetail, CreateSkill |
| Booking System | bookingController, bookingRoutes, Booking model | Bookings, SkillDetail |
| User Profile | authController, userController | Profile, Dashboard |
| Search & Filter | skillController | Skills page |
| Reviews & Ratings | bookingController | Bookings page |

---

**This structure provides a complete, scalable foundation for the SkillSwap Network application.** 🏗️
