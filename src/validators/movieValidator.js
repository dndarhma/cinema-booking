const { body } = require('express-validator');

const VALID_RATINGS = ['G', 'PG', 'PG-13', 'R', 'NC-17', 'SU', 'BO', 'R13', 'D17', 'D21'];

exports.movieCreateRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('genre').trim().notEmpty().withMessage('Genre is required'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive integer (in minutes)'),
  body('rating')
    .isIn(VALID_RATINGS)
    .withMessage(`Rating must be one of: ${VALID_RATINGS.join(', ')}`),
  body('release_date')
    .isDate()
    .withMessage('release_date must be a valid date (YYYY-MM-DD)'),
  body('poster_url')
    .optional()
    .isURL()
    .withMessage('poster_url must be a valid URL'),
];

exports.movieUpdateRules = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('duration')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive integer'),
  body('rating')
    .optional()
    .isIn(VALID_RATINGS)
    .withMessage(`Rating must be one of: ${VALID_RATINGS.join(', ')}`),
  body('release_date')
    .optional()
    .isDate()
    .withMessage('release_date must be a valid date (YYYY-MM-DD)'),
  body('poster_url')
    .optional()
    .isURL()
    .withMessage('poster_url must be a valid URL'),
];
