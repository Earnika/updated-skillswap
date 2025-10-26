const express = require('express');
const router = express.Router();

// Video routes
router.post('/token', (req, res) => {
  res.json({ 
    success: true, 
    token: 'dummy-token'
  });
});

module.exports = router;
