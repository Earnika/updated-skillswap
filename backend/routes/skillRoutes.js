const express = require('express');
const { body } = require('express-validator');
const {
  createSkill,
  getSkills,
  getSkillById,
  updateSkill,
  deleteSkill,
  getSkillsByProvider,
} = require('../controllers/skillController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { cache } = require('../middleware/cache');

const router = express.Router();

// Validation rules
const skillValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('timePerSession')
    .isInt({ min: 15 })
    .withMessage('Time per session must be at least 15 minutes'),
];

// Routes
router.get('/', cache(300), getSkills); // Cache for 5 minutes
router.post('/', protect, skillValidation, validate, createSkill);
router.get('/provider/:userId', cache(300), getSkillsByProvider); // Cache for 5 minutes
router.get('/:id', cache(300), getSkillById); // Cache for 5 minutes
router.put('/:id', protect, updateSkill);
router.delete('/:id', protect, deleteSkill);

module.exports = router;
