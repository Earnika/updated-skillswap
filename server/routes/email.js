import express from 'express';
import {
  getEmailPreferences,
  updateEmailPreferences,
  unsubscribeAll,
  resubscribe,
} from '../controllers/emailController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Protected routes
router.get('/preferences', protect, getEmailPreferences);
router.put('/preferences', protect, updateEmailPreferences);
router.post('/resubscribe', protect, resubscribe);

// Public routes
router.get('/unsubscribe/:token', unsubscribeAll);

export default router;
