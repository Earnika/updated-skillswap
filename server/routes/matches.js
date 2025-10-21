import { Router } from 'express';
import {
  getRecommendedMatches,
  saveMatch,
  connectWithMatch,
  dismissMatch,
  getConnectedMatches,
  getMatchScore
} from '../controllers/matchController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// All match routes require authentication
router.use(protect);

// Get match recommendations
router.get('/recommendations', getRecommendedMatches);

// Get connected matches
router.get('/connected', getConnectedMatches);

// Calculate match score with specific user
router.get('/score/:userId', getMatchScore);

// Save a match
router.post('/save', saveMatch);

// Connect with a match
router.post('/connect/:matchId', connectWithMatch);

// Dismiss a match
router.delete('/dismiss/:matchId', dismissMatch);

export default router;
