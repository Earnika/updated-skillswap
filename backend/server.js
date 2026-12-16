const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const cookieParser = require('cookie-parser');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Trust reverse proxy (Render) so rate limiting uses the real client IP
app.set('trust proxy', 1);

// Rate limiting configuration (increased for development)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // Limit each IP to 500 requests per windowMs (increased from 100)
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Keep authentication strict in production but practical during local development.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || (process.env.NODE_ENV === 'production' ? 5 : 100),
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Security Middleware
app.use(helmet()); // Set security headers
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    scriptSrc: ["'self'"],
    imgSrc: ["'self'", 'data:', 'https:'],
  },
}));

// CORS Configuration
const productionOrigin = (process.env.FRONTEND_URL || 'https://your-domain.com').replace(/\/+$/, '');
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? productionOrigin
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true, // Allow cookies
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Body parser with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Data sanitization against NoSQL injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Enable gzip compression
app.use(compression());

// Apply rate limiting to all routes
app.use(limiter);

// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// Connect to Database
connectDB();

// Connect to Redis (optional)
const { connectRedis } = require('./config/redis');
connectRedis();

// Import centralized routes
const apiRoutes = require('./routes/index');

// Apply stricter rate limit to auth routes specifically
const authRoutes = require('./routes/auth');
app.use('/api/auth', authLimiter, authRoutes);

// Apply all other API routes with general rate limiter
app.use('/api', apiRoutes);
app.use('/api/v1', apiRoutes);

// Root Route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to SkillSwap Network API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      users: '/api/users',
      sessions: '/api/sessions',
      matches: '/api/matches',
      notifications: '/api/notifications',
      achievements: '/api/achievements',
      gamification: '/api/gamification',
      settings: '/api/settings',
      search: '/api/search',
      credits: '/api/credits',
      video: '/api/video',
      email: '/api/email',
      admin: '/api/admin',
    },
  });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Start Server with Socket.io
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Initialize Socket.io
const { initializeSocket } = require('./socket/index');
const io = initializeSocket(server);
console.log('💬 Socket.io initialized');

// Make io accessible to routes if needed
app.set('io', io);
