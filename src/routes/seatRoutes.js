const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/seatController');

router.get('/', ctrl.getAllSeats);
router.get('/:id', ctrl.getSeatById);
router.post('/', ctrl.createSeat);
router.put('/:id', ctrl.updateSeat);
router.delete('/:id', ctrl.deleteSeat);

module.exports = router;
