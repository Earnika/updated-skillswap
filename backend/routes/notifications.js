const express = require('express');
const router = express.Router();

// Notification routes
router.get('/unread-count', (req, res) => {
  res.json({ 
    success: true, 
    count: 0
  });
});

router.get('/', (req, res) => {
  res.json({ 
    success: true, 
    data: []
  });
});

router.put('/:id/read', (req, res) => {
  res.json({ success: true, message: 'Notification marked as read' });
});

module.exports = router;
