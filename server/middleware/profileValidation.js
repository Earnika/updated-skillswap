import { body, param, validationResult } from 'express-validator';

/**
 * Middleware to handle validation errors
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg
      }))
    });
  }
  
  next();
};

/**
 * Validation for skills offered
 */
export const skillsOfferedValidation = [
  body('skillsOffered')
    .isArray().withMessage('Skills offered must be an array')
    .notEmpty().withMessage('Skills offered cannot be empty'),
  
  body('skillsOffered.*.name')
    .trim()
    .notEmpty().withMessage('Skill name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Skill name must be between 2 and 50 characters'),
  
  body('skillsOffered.*.category')
    .trim()
    .notEmpty().withMessage('Skill category is required')
    .isLength({ min: 2, max: 50 }).withMessage('Category must be between 2 and 50 characters'),
  
  body('skillsOffered.*.experienceLevel')
    .notEmpty().withMessage('Experience level is required')
    .isIn(['beginner', 'intermediate', 'advanced', 'expert'])
    .withMessage('Experience level must be: beginner, intermediate, advanced, or expert'),
  
  body('skillsOffered.*.description')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Description cannot exceed 200 characters'),
  
  handleValidationErrors
];

/**
 * Validation for skills wanted
 */
export const skillsWantedValidation = [
  body('skillsWanted')
    .isArray().withMessage('Skills wanted must be an array')
    .notEmpty().withMessage('Skills wanted cannot be empty'),
  
  body('skillsWanted.*.name')
    .trim()
    .notEmpty().withMessage('Skill name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Skill name must be between 2 and 50 characters'),
  
  body('skillsWanted.*.category')
    .trim()
    .notEmpty().withMessage('Skill category is required')
    .isLength({ min: 2, max: 50 }).withMessage('Category must be between 2 and 50 characters'),
  
  body('skillsWanted.*.desiredLevel')
    .notEmpty().withMessage('Desired level is required')
    .isIn(['beginner', 'intermediate', 'advanced', 'expert'])
    .withMessage('Desired level must be: beginner, intermediate, advanced, or expert'),
  
  handleValidationErrors
];

/**
 * Validation for availability
 */
export const availabilityValidation = [
  body('availability')
    .isArray().withMessage('Availability must be an array')
    .notEmpty().withMessage('Availability cannot be empty'),
  
  body('availability.*.day')
    .notEmpty().withMessage('Day is required')
    .isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])
    .withMessage('Day must be a valid weekday (lowercase)'),
  
  body('availability.*.timeSlots')
    .isArray().withMessage('Time slots must be an array')
    .notEmpty().withMessage('At least one time slot is required'),
  
  body('availability.*.timeSlots.*')
    .trim()
    .notEmpty().withMessage('Time slot cannot be empty')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]-([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Time slot must be in format HH:MM-HH:MM (e.g., 09:00-12:00)'),
  
  handleValidationErrors
];

/**
 * Validation for user ID parameter
 */
export const userIdValidation = [
  param('userId')
    .notEmpty().withMessage('User ID is required')
    .isMongoId().withMessage('Invalid user ID format'),
  
  handleValidationErrors
];
