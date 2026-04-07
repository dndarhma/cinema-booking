const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/showtimeController');
const { showtimeCreateRules, showtimeUpdateRules } = require('../validators/showtimeValidator');

router.get('/', ctrl.getAllShowtimes);
router.get('/:id', ctrl.getShowtimeById);
router.post('/', showtimeCreateRules, ctrl.createShowtime);
router.put('/:id', showtimeUpdateRules, ctrl.updateShowtime);
router.delete('/:id', ctrl.deleteShowtime);
router.get('/:id/seats', ctrl.getShowtimeSeats);

module.exports = router;
