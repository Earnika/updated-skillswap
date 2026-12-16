/**
 * Centralized API Routes
 * Imports and mounts all route modules
 */

const express = require('express');
const router = express.Router();

// Import route modules from local backend routes
const authRoutes = require('./auth');
const usersRoutes = require('./users');
const sessionsRoutes = require('./sessions');
const matchesRoutes = require('./matches');
const notificationsRoutes = require('./notifications');
const achievementsRoutes = require('./achievements');
const gamificationRoutes = require('./gamification');
const settingsRoutes = require('./settings');
const creditsRoutes = require('./credits');
const skillRoutes = require('./skillRoutes');
const bookingsRoutes = require('./bookingRoutes');
const messageRoutes = require('./messageRoutes');
const videoRoutes = require('./video');
const emailRoutes = require('./email');
const adminRoutes = require('./admin');

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', usersRoutes); // Handles /api/users/me, /api/users/profile
router.use('/sessions', sessionsRoutes);
router.use('/matches', matchesRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/achievements', achievementsRoutes);
router.use('/gamification', gamificationRoutes);
router.use('/settings', settingsRoutes);
router.use('/credits', creditsRoutes);
router.use('/skills', skillRoutes);
router.use('/bookings', bookingsRoutes);
router.use('/messages', messageRoutes);
router.use('/video', videoRoutes);
router.use('/email', emailRoutes);
router.use('/admin', adminRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
