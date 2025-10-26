const express = require('express');
const router = express.Router();
const {
  searchUsers,
  searchSkills,
  exploreSkills,
  trendingSkills,
  topTeachers,
  recentlyJoined,
  globalSearch
} = require('../controllers/searchController');

// Global search (combines users and skills)
router.get('/', globalSearch);

// Search users
router.get('/users', searchUsers);

// Search skills
router.get('/skills', searchSkills);

// Explore skills by category
router.get('/explore', exploreSkills);

// Get trending skills
router.get('/trending', trendingSkills);

// Get top teachers
router.get('/top-teachers', topTeachers);

// Get recently joined members
router.get('/recently-joined', recentlyJoined);

module.exports = router;
