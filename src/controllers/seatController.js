const { Seat, Hall, Cinema } = require('../models');
const { validationResult } = require('express-validator');

exports.getAllSeats = async (req, res, next) => {
  try {
    const seats = await Seat.findAll({
      include: [{ model: Hall, as: 'hall', include: [{ model: Cinema, as: 'cinema' }] }],
      order: [['row', 'ASC'], ['number', 'ASC']],
    });
    res.json({ success: true, data: seats });
  } catch (err) {
    next(err);
  }
};

exports.getSeatById = async (req, res, next) => {
  try {
    const seat = await Seat.findByPk(req.params.id, {
      include: [{ model: Hall, as: 'hall' }],
    });
    if (!seat) return res.status(404).json({ success: false, message: 'Seat not found' });
    res.json({ success: true, data: seat });
  } catch (err) {
    next(err);
  }
};

exports.createSeat = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

    const hall = await Hall.findByPk(req.body.hall_id);
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });

    const seat = await Seat.create(req.body);
    res.status(201).json({ success: true, data: seat });
  } catch (err) {
    next(err);
  }
};

exports.updateSeat = async (req, res, next) => {
  try {
    const seat = await Seat.findByPk(req.params.id);
    if (!seat) return res.status(404).json({ success: false, message: 'Seat not found' });

    await seat.update(req.body);
    res.json({ success: true, data: seat });
  } catch (err) {
    next(err);
  }
};

exports.deleteSeat = async (req, res, next) => {
  try {
    const seat = await Seat.findByPk(req.params.id);
    if (!seat) return res.status(404).json({ success: false, message: 'Seat not found' });

    await seat.destroy();
    res.json({ success: true, message: 'Seat deleted successfully' });
  } catch (err) {
    next(err);
  }
};
