const express = require('express');
const router = express.Router();

// Settings routes
router.get('/', (req, res) => {
  res.json({ 
    success: true, 
    data: {}
  });
});

router.put('/', (req, res) => {
  res.json({ success: true, message: 'Settings updated' });
});

module.exports = router;
