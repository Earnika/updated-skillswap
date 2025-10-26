const express = require('express');
const {
  generateToken,
  endSession,
  getSessionDetails,
  canJoinSession,
} = require('../controllers/videoController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Routes
router.post('/token/:sessionId', generateToken);
router.post('/end/:sessionId', endSession);
router.get('/session/:sessionId', getSessionDetails);
router.get('/can-join/:sessionId', canJoinSession);

module.exports = router;
