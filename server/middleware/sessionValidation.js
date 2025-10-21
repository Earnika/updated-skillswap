import { body, param, query, validationResult } from 'express-validator';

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
 * Validation for session request creation
 */
export const createSessionValidation = [
  body('teacherId')
    .notEmpty().withMessage('Teacher ID is required')
    .isMongoId().withMessage('Invalid teacher ID format'),
  
  body('skill')
    .trim()
    .notEmpty().withMessage('Skill is required')
    .isLength({ min: 2, max: 100 }).withMessage('Skill must be between 2 and 100 characters'),
  
  body('scheduledDate')
    .notEmpty().withMessage('Scheduled date is required')
    .isISO8601().withMessage('Invalid date format (use ISO 8601)')
    .custom((value) => {
      const date = new Date(value);
      const now = new Date();
      if (date <= now) {
        throw new Error('Scheduled date must be in the future');
      }
      return true;
    }),
  
  body('duration')
    .notEmpty().withMessage('Duration is required')
    .isInt({ min: 15, max: 240 }).withMessage('Duration must be between 15 and 240 minutes'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Notes cannot exceed 1000 characters'),
  
  body('creditsUsed')
    .optional()
    .isInt({ min: 1, max: 10 }).withMessage('Credits used must be between 1 and 10'),
  
  handleValidationErrors
];

/**
 * Validation for session ID parameter
 */
export const sessionIdValidation = [
  param('sessionId')
    .notEmpty().withMessage('Session ID is required')
    .isMongoId().withMessage('Invalid session ID format'),
  
  handleValidationErrors
];

/**
 * Validation for decline session
 */
export const declineSessionValidation = [
  param('sessionId')
    .notEmpty().withMessage('Session ID is required')
    .isMongoId().withMessage('Invalid session ID format'),
  
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Reason cannot exceed 500 characters'),
  
  handleValidationErrors
];

/**
 * Validation for cancel session
 */
export const cancelSessionValidation = [
  param('sessionId')
    .notEmpty().withMessage('Session ID is required')
    .isMongoId().withMessage('Invalid session ID format'),
  
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Reason cannot exceed 500 characters'),
  
  handleValidationErrors
];

/**
 * Validation for session filters
 */
export const sessionFiltersValidation = [
  query('status')
    .optional()
    .isIn(['pending', 'accepted', 'completed', 'cancelled'])
    .withMessage('Status must be: pending, accepted, completed, or cancelled'),
  
  query('startDate')
    .optional()
    .isISO8601().withMessage('Invalid start date format'),
  
  query('endDate')
    .optional()
    .isISO8601().withMessage('Invalid end date format'),
  
  query('type')
    .optional()
    .isIn(['upcoming', 'past', 'all'])
    .withMessage('Type must be: upcoming, past, or all'),
  
  handleValidationErrors
];
