const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/bookingController');
const { bookingCreateRules } = require('../validators/bookingValidator');

router.get('/', ctrl.getAllBookings);
router.get('/code/:code', ctrl.getBookingByCode);
router.get('/:id', ctrl.getBookingById);
router.post('/', bookingCreateRules, ctrl.createBooking);
router.put('/:id/confirm', ctrl.confirmBooking);
router.delete('/:id/cancel', ctrl.cancelBooking);

module.exports = router;
