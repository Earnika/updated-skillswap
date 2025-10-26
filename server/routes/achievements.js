import { Router } from 'express';
import {
  getAllAchievements,
  getUnlockedAchievements,
  getAchievementProgress,
  checkUserAchievements,
  getRecentUnlocks,
  getAchievementCategories
} from '../controllers/achievementController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// All achievement routes require authentication
router.use(protect);

// Get all achievements with user progress
router.get('/', getAllAchievements);

// Get unlocked achievements
router.get('/unlocked', getUnlockedAchievements);

// Get achievement progress
router.get('/progress', getAchievementProgress);

// Check and award new achievements
router.post('/check', checkUserAchievements);

// Get recent unlocks
router.get('/recent', getRecentUnlocks);

// Get achievement categories
router.get('/categories', getAchievementCategories);

export default router;
