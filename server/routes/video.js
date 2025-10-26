import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  canJoinVideoCall,
  getSessionDetails,
  generateToken,
  endVideoCall,
  createVideoRoom
} from '../controllers/videoController.js';

const router = Router();

// All routes require authentication
router.use(protect);

// Check if user can join video call
router.get('/can-join/:sessionId', canJoinVideoCall);

// Get session details for video room
router.get('/session/:sessionId', getSessionDetails);

// Generate Agora RTC token
router.post('/token/:sessionId', generateToken);

// End video call
router.post('/end/:sessionId', endVideoCall);

// Create video room (when session is accepted)
router.post('/create-room/:sessionId', createVideoRoom);

export default router;
