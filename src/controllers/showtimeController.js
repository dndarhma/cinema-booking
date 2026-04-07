const { Showtime, Movie, Hall, Cinema, Seat, BookingSeat, Booking } = require('../models');
const { validationResult } = require('express-validator');
const { Op } = require('sequelize');

exports.getAllShowtimes = async (req, res, next) => {
  try {
    const { date, movie_id, cinema_id, status } = req.query;
    const where = {};
    if (date) where.show_date = date;
    if (movie_id) where.movie_id = movie_id;
    if (status) where.status = status;
    else where.status = 'scheduled';

    const includeHall = {
      model: Hall,
      as: 'hall',
      where: cinema_id ? { cinema_id } : undefined,
      include: [{ model: Cinema, as: 'cinema' }],
    };

    const showtimes = await Showtime.findAll({
      where,
      include: [
        { model: Movie, as: 'movie' },
        includeHall,
      ],
      order: [['show_date', 'ASC'], ['start_time', 'ASC']],
    });

    res.json({ success: true, data: showtimes });
  } catch (err) {
    next(err);
  }
};

exports.getShowtimeById = async (req, res, next) => {
  try {
    const showtime = await Showtime.findByPk(req.params.id, {
      include: [
        { model: Movie, as: 'movie' },
        { model: Hall, as: 'hall', include: [{ model: Cinema, as: 'cinema' }] },
      ],
    });
    if (!showtime) return res.status(404).json({ success: false, message: 'Showtime not found' });
    res.json({ success: true, data: showtime });
  } catch (err) {
    next(err);
  }
};

exports.createShowtime = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

    const [movie, hall] = await Promise.all([
      Movie.findByPk(req.body.movie_id),
      Hall.findByPk(req.body.hall_id),
    ]);
    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found' });
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });

    const showtime = await Showtime.create(req.body);
    res.status(201).json({ success: true, data: showtime });
  } catch (err) {
    next(err);
  }
};

exports.updateShowtime = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

    const showtime = await Showtime.findByPk(req.params.id);
    if (!showtime) return res.status(404).json({ success: false, message: 'Showtime not found' });

    await showtime.update(req.body);
    res.json({ success: true, data: showtime });
  } catch (err) {
    next(err);
  }
};

exports.deleteShowtime = async (req, res, next) => {
  try {
    const showtime = await Showtime.findByPk(req.params.id);
    if (!showtime) return res.status(404).json({ success: false, message: 'Showtime not found' });

    await showtime.destroy();
    res.json({ success: true, message: 'Showtime deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getShowtimeSeats = async (req, res, next) => {
  try {
    const showtime = await Showtime.findByPk(req.params.id, {
      include: [{ model: Hall, as: 'hall' }],
    });
    if (!showtime) return res.status(404).json({ success: false, message: 'Showtime not found' });

    const allSeats = await Seat.findAll({
      where: { hall_id: showtime.hall_id, is_active: true },
      order: [['row', 'ASC'], ['number', 'ASC']],
    });

    const bookedSeats = await BookingSeat.findAll({
      where: { showtime_id: req.params.id },
      include: [{
        model: Booking,
        as: 'booking',
        where: { status: { [Op.in]: ['pending', 'confirmed'] } },
        attributes: [],
      }],
      attributes: ['seat_id'],
    });

    const bookedSeatIds = new Set(bookedSeats.map((bs) => bs.seat_id));

    const seatsWithAvailability = allSeats.map((seat) => ({
      ...seat.toJSON(),
      is_available: !bookedSeatIds.has(seat.id),
    }));

    res.json({
      success: true,
      data: {
        showtime_id: showtime.id,
        hall: showtime.hall,
        total_seats: allSeats.length,
        available_seats: seatsWithAvailability.filter((s) => s.is_available).length,
        booked_seats: bookedSeatIds.size,
        seats: seatsWithAvailability,
      },
    });
  } catch (err) {
    next(err);
  }
};
