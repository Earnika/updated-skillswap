const express = require('express');
const router = express.Router();

// Gamification routes
router.get('/leaderboard', (req, res) => {
  res.json({ 
    success: true, 
    data: []
  });
});

router.get('/stats', (req, res) => {
  res.json({ 
    success: true, 
    data: {
      points: 0,
      level: 1,
      achievements: 0
    }
  });
});

module.exports = router;
