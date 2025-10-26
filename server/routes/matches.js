import { Router } from 'express';
import {
  getRecommendedMatches,
  saveMatch,
  connectWithMatch,
  dismissMatch,
  getConnectedMatches,
  getMatchScore
} from '../controllers/matchController.js';
import {
  recordMatchFeedback,
  getFeedbackHistory,
  getMatchStats,
  recordSessionOutcome,
  getSkillRecommendations
} from '../controllers/matchFeedbackController.js';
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

// Feedback routes
router.post('/feedback', recordMatchFeedback);
router.get('/feedback/history', getFeedbackHistory);
router.get('/feedback/stats', getMatchStats);
router.post('/feedback/session-outcome', recordSessionOutcome);

// AI/ML recommendations
router.get('/recommendations/skills', getSkillRecommendations);

export default router;
