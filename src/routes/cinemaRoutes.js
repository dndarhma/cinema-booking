const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/cinemaController');

router.get('/', ctrl.getAllCinemas);
router.get('/:id', ctrl.getCinemaById);
router.post('/', ctrl.createCinema);
router.put('/:id', ctrl.updateCinema);
router.delete('/:id', ctrl.deleteCinema);
router.get('/:id/halls', ctrl.getCinemaHalls);

module.exports = router;
