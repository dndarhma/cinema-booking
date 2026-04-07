const { body } = require('express-validator');

exports.showtimeCreateRules = [
  body('movie_id').isInt({ min: 1 }).withMessage('movie_id must be a valid integer'),
  body('hall_id').isInt({ min: 1 }).withMessage('hall_id must be a valid integer'),
  body('show_date').isDate().withMessage('show_date must be a valid date (YYYY-MM-DD)'),
  body('start_time')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('start_time must be in HH:MM format'),
  body('end_time')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('end_time must be in HH:MM format'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('price must be a non-negative number'),
];

exports.showtimeUpdateRules = [
  body('show_date').optional().isDate().withMessage('show_date must be a valid date (YYYY-MM-DD)'),
  body('start_time')
    .optional()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('start_time must be in HH:MM format'),
  body('end_time')
    .optional()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('end_time must be in HH:MM format'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('price must be a non-negative number'),
  body('status')
    .optional()
    .isIn(['scheduled', 'cancelled', 'completed'])
    .withMessage('status must be one of: scheduled, cancelled, completed'),
];
