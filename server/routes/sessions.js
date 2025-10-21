import { Router } from 'express';
import {
  createSessionRequest,
  acceptSession,
  declineSession,
  cancelSession,
  completeSession,
  getUserSessions,
  getSessionDetails
} from '../controllers/sessionController.js';
import { protect } from '../middleware/auth.js';
import {
  createSessionValidation,
  sessionIdValidation,
  declineSessionValidation,
  cancelSessionValidation,
  sessionFiltersValidation
} from '../middleware/sessionValidation.js';

const router = Router();

// All session routes require authentication
router.use(protect);

// Session management
router.post('/request', createSessionValidation, createSessionRequest);
router.put('/:sessionId/accept', sessionIdValidation, acceptSession);
router.put('/:sessionId/decline', declineSessionValidation, declineSession);
router.put('/:sessionId/cancel', cancelSessionValidation, cancelSession);
router.put('/:sessionId/complete', sessionIdValidation, completeSession);

// Session queries
router.get('/my-sessions', sessionFiltersValidation, getUserSessions);
router.get('/:sessionId', sessionIdValidation, getSessionDetails);

export default router;
