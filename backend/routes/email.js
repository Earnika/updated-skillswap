const express = require('express');
const router = express.Router();

// Email routes
router.post('/send', (req, res) => {
  res.json({ success: true, message: 'Email sent' });
});

module.exports = router;
