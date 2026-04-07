const express = require('express');
const router = express.Router();

router.use('/movies', require('./movieRoutes'));
router.use('/cinemas', require('./cinemaRoutes'));
router.use('/halls', require('./hallRoutes'));
router.use('/seats', require('./seatRoutes'));
router.use('/showtimes', require('./showtimeRoutes'));
router.use('/bookings', require('./bookingRoutes'));
router.use('/tickets', require('./ticketRoutes'));

module.exports = router;
