import express from 'express';
import {
  getStats,
  getAllUsers,
  getUserDetails,
  blockUser,
  unblockUser,
  deleteUser,
  getAllSessions,
  getActivityFeed,
  makeAdmin,
  removeAdmin
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminAuth.js';

const router = express.Router();

// All routes require authentication and admin privileges
router.use(protect);
router.use(adminOnly);

// Get platform statistics
router.get('/stats', getStats);

// Get activity feed
router.get('/activity', getActivityFeed);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserDetails);
router.put('/users/:id/block', blockUser);
router.put('/users/:id/unblock', unblockUser);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/make-admin', makeAdmin);
router.put('/users/:id/remove-admin', removeAdmin);

// Session management
router.get('/sessions', getAllSessions);

export default router;
