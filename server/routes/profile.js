import { Router } from 'express';
import {
  updateSkillsOffered,
  updateSkillsWanted,
  updateAvailability,
  getUserProfile,
  uploadAvatar,
  searchUsersBySkills,
  getAllUsers
} from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';
import {
  skillsOfferedValidation,
  skillsWantedValidation,
  availabilityValidation,
  userIdValidation
} from '../middleware/profileValidation.js';

const router = Router();

// Public routes
router.get('/search', searchUsersBySkills);
router.get('/all', getAllUsers);
router.get('/:userId', userIdValidation, getUserProfile);

// Protected routes
router.put('/skills/offered', protect, skillsOfferedValidation, updateSkillsOffered);
router.put('/skills/wanted', protect, skillsWantedValidation, updateSkillsWanted);
router.put('/availability', protect, availabilityValidation, updateAvailability);
router.post('/avatar', protect, uploadAvatar);

export default router;
