const { body } = require('express-validator');

exports.bookingCreateRules = [
  body('showtime_id').isInt({ min: 1 }).withMessage('showtime_id must be a valid integer'),
  body('seat_ids')
    .isArray({ min: 1 })
    .withMessage('seat_ids must be a non-empty array'),
  body('seat_ids.*')
    .isInt({ min: 1 })
    .withMessage('Each seat_id must be a valid integer'),
  body('customer_name').trim().notEmpty().withMessage('customer_name is required'),
  body('customer_email')
    .isEmail()
    .normalizeEmail()
    .withMessage('customer_email must be a valid email'),
  body('customer_phone')
    .optional()
    .isMobilePhone()
    .withMessage('customer_phone must be a valid phone number'),
  body('payment_method')
    .optional()
    .isIn(['cash', 'transfer', 'ewallet', 'credit_card'])
    .withMessage('payment_method must be one of: cash, transfer, ewallet, credit_card'),
];
