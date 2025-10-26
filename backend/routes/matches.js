const express = require('express');
const router = express.Router();

// Match routes
router.get('/recommendations', (req, res) => {
  res.json({ 
    success: true, 
    data: []
  });
});

router.get('/', (req, res) => {
  res.json({ 
    success: true, 
    data: []
  });
});

module.exports = router;
