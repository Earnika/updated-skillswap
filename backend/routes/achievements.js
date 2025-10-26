const express = require('express');
const router = express.Router();

// Achievement routes
router.get('/', (req, res) => {
  res.json({ 
    success: true, 
    data: []
  });
});

module.exports = router;
