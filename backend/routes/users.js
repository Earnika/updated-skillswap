const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Protected routes
router.get('/me', protect, authController.getMe);
router.get('/profile', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);

// Public routes
router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);

module.exports = router;
