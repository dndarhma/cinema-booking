const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/movieController');
const { movieCreateRules, movieUpdateRules } = require('../validators/movieValidator');

router.get('/', ctrl.getAllMovies);
router.get('/:id', ctrl.getMovieById);
router.post('/', movieCreateRules, ctrl.createMovie);
router.put('/:id', movieUpdateRules, ctrl.updateMovie);
router.delete('/:id', ctrl.deleteMovie);
router.get('/:id/showtimes', ctrl.getMovieShowtimes);

module.exports = router;
