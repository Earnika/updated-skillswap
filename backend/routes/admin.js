const express = require('express');
const router = express.Router();

// Admin routes
router.get('/stats', (req, res) => {
  res.json({ 
    success: true, 
    data: {
      users: 0,
      sessions: 0,
      matches: 0
    }
  });
});

module.exports = router;
