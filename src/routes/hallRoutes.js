const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/hallController');

router.get('/', ctrl.getAllHalls);
router.get('/:id', ctrl.getHallById);
router.post('/', ctrl.createHall);
router.put('/:id', ctrl.updateHall);
router.delete('/:id', ctrl.deleteHall);
router.get('/:id/seats', ctrl.getHallSeats);

module.exports = router;
