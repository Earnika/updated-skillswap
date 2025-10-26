import express from 'express';
import {
  getSettings,
  updateAccountSettings,
  updateNotificationPreferences,
  updatePrivacySettings,
  updateLanguageSettings,
  deleteAccount
} from '../controllers/settingsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get all settings
router.get('/', getSettings);

// Update account settings (email, password)
router.put('/account', updateAccountSettings);

// Update notification preferences
router.put('/notifications', updateNotificationPreferences);

// Update privacy settings
router.put('/privacy', updatePrivacySettings);

// Update language and region settings
router.put('/language', updateLanguageSettings);

// Delete account
router.delete('/account', deleteAccount);

export default router;
