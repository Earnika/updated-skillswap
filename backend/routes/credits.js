const express = require('express');
const router = express.Router();

// Credits routes
router.get('/balance', (req, res) => {
  res.json({ 
    success: true, 
    balance: 0
  });
});

module.exports = router;
