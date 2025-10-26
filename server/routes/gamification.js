import { Router } from 'express';
import {
  getLeaderboardData,
  getUserStats,
  updateDailyStreak,
  getProfileCompletenessData,
  getLevelInfo,
  getTopUsers
} from '../controllers/gamificationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/levels', getLevelInfo);

// Protected routes
router.use(protect);

// Get leaderboard
router.get('/leaderboard', getLeaderboardData);

// Get user stats
router.get('/stats', getUserStats);

// Update daily streak
router.post('/streak', updateDailyStreak);

// Get profile completeness
router.get('/profile-completeness', getProfileCompletenessData);

// Get top users
router.get('/top-users', getTopUsers);

export default router;
