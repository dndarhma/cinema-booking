const { Movie, Showtime, Hall, Cinema } = require('../models');
const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
const tmdb = require('../services/tmdbService');

exports.getAllMovies = async (req, res, next) => {
  try {
    const { query, type, page = 1 } = req.query;

    let data;
    if (query) {
      data = await tmdb.searchMovies(query.trim(), parseInt(page));
    } else if (type === 'now_playing') {
      data = await tmdb.getNowPlaying(parseInt(page));
    } else if (type === 'popular') {
      data = await tmdb.getPopularMovies(parseInt(page));
    } else {
      data = await tmdb.discoverIndonesianMovies(parseInt(page));
    }
    return res.json({ success: true, source: 'TMDB', ...data });
  } catch (err) {
    next(err);
  }
};

exports.getMovieById = async (req, res, next) => {
  try {
    const movie = await Movie.findByPk(req.params.id);
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });
    res.json({ success: true, data: movie });
  } catch (err) {
    next(err);
  }
};

exports.createMovie = async (req, res, next) => {
  try {
    const { tmdb_id, ...body } = req.body;

    if (tmdb_id) {
      const tmdbMovie = await tmdb.getMovieDetail(parseInt(tmdb_id));

      const existing = await Movie.findOne({
        where: { title: tmdbMovie.title, release_date: tmdbMovie.release_date },
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'Movie already exists in local database',
          data: existing,
        });
      }

      const allowedRatings = ['G', 'PG', 'PG-13', 'R', 'NC-17', 'SU', 'BO', 'R13', 'D17', 'D21'];
      const movie = await Movie.create({
        title: body.title || tmdbMovie.title,
        description: body.description || tmdbMovie.description,
        genre:
          body.genre ||
          (tmdbMovie.genres && tmdbMovie.genres.length ? tmdbMovie.genres.join(', ') : 'General'),
        duration: parseInt(body.duration || tmdbMovie.runtime || 120),
        rating: allowedRatings.includes(body.rating) ? body.rating : 'SU',
        poster_url: body.poster_url || tmdbMovie.poster_url,
        release_date: body.release_date || tmdbMovie.release_date,
        is_active: body.is_active !== undefined ? body.is_active : true,
      });

      return res.status(201).json({
        success: true,
        message: `Movie "${movie.title}" imported from TMDB (tmdb_id: ${tmdb_id})`,
        data: movie,
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

    const movie = await Movie.create(body);
    res.status(201).json({ success: true, data: movie });
  } catch (err) {
    if (err.response && err.response.status === 404) {
      return res.status(404).json({ success: false, message: 'Movie not found on TMDB' });
    }
    next(err);
  }
};

exports.updateMovie = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

    const movie = await Movie.findByPk(req.params.id);
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });

    await movie.update(req.body);
    res.json({ success: true, data: movie });
  } catch (err) {
    next(err);
  }
};

exports.deleteMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findByPk(req.params.id);
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });

    await movie.destroy();
    res.json({ success: true, message: 'Movie deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getMovieShowtimes = async (req, res, next) => {
  try {
    const movie = await Movie.findByPk(req.params.id);
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });

    const { date } = req.query;
    const where = { movie_id: req.params.id, status: 'scheduled' };
    if (date) where.show_date = date;

    const showtimes = await Showtime.findAll({
      where,
      include: [
        {
          model: Hall,
          as: 'hall',
          include: [{ model: Cinema, as: 'cinema' }],
        },
      ],
      order: [['show_date', 'ASC'], ['start_time', 'ASC']],
    });

    res.json({ success: true, data: showtimes });
  } catch (err) {
    next(err);
  }
};
