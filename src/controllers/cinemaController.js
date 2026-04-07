const { Cinema, Hall } = require('../models');
const { validationResult } = require('express-validator');

exports.getAllCinemas = async (req, res, next) => {
  try {
    const { city } = req.query;
    const where = {};
    if (city) where.city = city;

    const cinemas = await Cinema.findAll({ where, order: [['name', 'ASC']] });
    res.json({ success: true, data: cinemas });
  } catch (err) {
    next(err);
  }
};

exports.getCinemaById = async (req, res, next) => {
  try {
    const cinema = await Cinema.findByPk(req.params.id);
    if (!cinema) return res.status(404).json({ success: false, message: 'Cinema not found' });
    res.json({ success: true, data: cinema });
  } catch (err) {
    next(err);
  }
};

exports.createCinema = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

    const cinema = await Cinema.create(req.body);
    res.status(201).json({ success: true, data: cinema });
  } catch (err) {
    next(err);
  }
};

exports.updateCinema = async (req, res, next) => {
  try {
    const cinema = await Cinema.findByPk(req.params.id);
    if (!cinema) return res.status(404).json({ success: false, message: 'Cinema not found' });

    await cinema.update(req.body);
    res.json({ success: true, data: cinema });
  } catch (err) {
    next(err);
  }
};

exports.deleteCinema = async (req, res, next) => {
  try {
    const cinema = await Cinema.findByPk(req.params.id);
    if (!cinema) return res.status(404).json({ success: false, message: 'Cinema not found' });

    await cinema.destroy();
    res.json({ success: true, message: 'Cinema deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getCinemaHalls = async (req, res, next) => {
  try {
    const cinema = await Cinema.findByPk(req.params.id);
    if (!cinema) return res.status(404).json({ success: false, message: 'Cinema not found' });

    const halls = await Hall.findAll({
      where: { cinema_id: req.params.id, is_active: true },
      order: [['name', 'ASC']],
    });

    res.json({ success: true, data: halls });
  } catch (err) {
    next(err);
  }
};
