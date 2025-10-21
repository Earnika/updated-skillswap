const express = require('express');
const {
  getUsers,
  getUserById,
  getUserCredits,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Routes
router.get('/', getUsers);
router.get('/:id', getUserById);
router.get('/:id/credits', protect, getUserCredits);

module.exports = router;
