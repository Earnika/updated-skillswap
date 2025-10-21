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
router.get('/', getSkills);
router.post('/', protect, skillValidation, validate, createSkill);
router.get('/provider/:userId', getSkillsByProvider);
router.get('/:id', getSkillById);
router.put('/:id', protect, updateSkill);
router.delete('/:id', protect, deleteSkill);

module.exports = router;
