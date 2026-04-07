const { Hall, Cinema, Seat } = require('../models');
const { validationResult } = require('express-validator');

exports.getAllHalls = async (req, res, next) => {
  try {
    const halls = await Hall.findAll({
      include: [{ model: Cinema, as: 'cinema' }],
      order: [['name', 'ASC']],
    });
    res.json({ success: true, data: halls });
  } catch (err) {
    next(err);
  }
};

exports.getHallById = async (req, res, next) => {
  try {
    const hall = await Hall.findByPk(req.params.id, {
      include: [{ model: Cinema, as: 'cinema' }],
    });
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });
    res.json({ success: true, data: hall });
  } catch (err) {
    next(err);
  }
};

exports.createHall = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

    const cinema = await Cinema.findByPk(req.body.cinema_id);
    if (!cinema) return res.status(404).json({ success: false, message: 'Cinema not found' });

    const hall = await Hall.create(req.body);
    res.status(201).json({ success: true, data: hall });
  } catch (err) {
    next(err);
  }
};

exports.updateHall = async (req, res, next) => {
  try {
    const hall = await Hall.findByPk(req.params.id);
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });

    await hall.update(req.body);
    res.json({ success: true, data: hall });
  } catch (err) {
    next(err);
  }
};

exports.deleteHall = async (req, res, next) => {
  try {
    const hall = await Hall.findByPk(req.params.id);
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });

    await hall.destroy();
    res.json({ success: true, message: 'Hall deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getHallSeats = async (req, res, next) => {
  try {
    const hall = await Hall.findByPk(req.params.id);
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });

    const seats = await Seat.findAll({
      where: { hall_id: req.params.id },
      order: [['row', 'ASC'], ['number', 'ASC']],
    });

    res.json({ success: true, data: seats });
  } catch (err) {
    next(err);
  }
};
