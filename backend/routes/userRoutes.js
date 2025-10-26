const express = require('express');
const {
  getUsers,
  getUserById,
  getUserCredits,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { cache } = require('../middleware/cache');

const router = express.Router();

// Routes
router.get('/', cache(120), getUsers); // Cache for 2 minutes
router.get('/:id', cache(120), getUserById); // Cache for 2 minutes
router.get('/:id/credits', protect, getUserCredits);

module.exports = router;
