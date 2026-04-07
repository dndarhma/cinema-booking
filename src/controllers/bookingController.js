const { Booking, BookingSeat, Showtime, Seat, Movie, Hall, Cinema, Ticket } = require('../models');
const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const eventBus = require('../events/eventBus');

const BOOKING_EXPIRE_MINUTES = 15;

exports.getAllBookings = async (req, res, next) => {
  try {
    const { status, customer_email } = req.query;
    const where = {};
    if (status) where.status = status;
    if (customer_email) where.customer_email = customer_email;

    const bookings = await Booking.findAll({
      where,
      include: [
        {
          model: Showtime,
          as: 'showtime',
          include: [
            { model: Movie, as: 'movie' },
            { model: Hall, as: 'hall', include: [{ model: Cinema, as: 'cinema' }] },
          ],
        },
        {
          model: BookingSeat,
          as: 'booking_seats',
          include: [{ model: Seat, as: 'seat' }],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [
        {
          model: Showtime,
          as: 'showtime',
          include: [
            { model: Movie, as: 'movie' },
            { model: Hall, as: 'hall', include: [{ model: Cinema, as: 'cinema' }] },
          ],
        },
        {
          model: BookingSeat,
          as: 'booking_seats',
          include: [{ model: Seat, as: 'seat' }],
        },
        { model: Ticket, as: 'tickets' },
      ],
    });

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

exports.getBookingByCode = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      where: { booking_code: req.params.code },
      include: [
        {
          model: Showtime,
          as: 'showtime',
          include: [
            { model: Movie, as: 'movie' },
            { model: Hall, as: 'hall', include: [{ model: Cinema, as: 'cinema' }] },
          ],
        },
        {
          model: BookingSeat,
          as: 'booking_seats',
          include: [{ model: Seat, as: 'seat' }],
        },
        { model: Ticket, as: 'tickets' },
      ],
    });

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

exports.createBooking = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await transaction.rollback();
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { showtime_id, seat_ids, customer_name, customer_email, customer_phone, payment_method } = req.body;

    const showtime = await Showtime.findByPk(showtime_id, { transaction });
    if (!showtime) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Showtime not found' });
    }
    if (showtime.status !== 'scheduled') {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Showtime is not available for booking' });
    }

    const seats = await Seat.findAll({
      where: { id: { [Op.in]: seat_ids }, hall_id: showtime.hall_id, is_active: true },
      transaction,
    });
    if (seats.length !== seat_ids.length) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'One or more seats are invalid or inactive' });
    }

    const conflicts = await BookingSeat.findAll({
      where: { showtime_id, seat_id: { [Op.in]: seat_ids } },
      include: [{
        model: Booking,
        as: 'booking',
        where: { status: { [Op.in]: ['pending', 'confirmed'] } },
        attributes: ['id', 'booking_code', 'status'],
      }],
      transaction,
    });

    if (conflicts.length > 0) {
      await transaction.rollback();
      const takenSeats = conflicts.map((c) => c.seat_id);
      return res.status(409).json({
        success: false,
        message: 'One or more seats are already reserved or booked',
        taken_seat_ids: takenSeats,
      });
    }

    const pricePerSeat = parseFloat(showtime.price);
    const totalPrice = pricePerSeat * seats.length;

    const expiresAt = new Date(Date.now() + BOOKING_EXPIRE_MINUTES * 60 * 1000);

    const booking = await Booking.create({
      showtime_id,
      customer_name,
      customer_email,
      customer_phone,
      total_price: totalPrice,
      status: 'pending',
      payment_method: payment_method || null,
      payment_status: 'unpaid',
      expires_at: expiresAt,
    }, { transaction });

    const bookingSeatData = seats.map((seat) => ({
      booking_id: booking.id,
      showtime_id,
      seat_id: seat.id,
      price: pricePerSeat,
    }));

    await BookingSeat.bulkCreate(bookingSeatData, { transaction });

    await transaction.commit();

    eventBus.emit('booking.created', {
      bookingId: booking.id,
      bookingCode: booking.booking_code,
      customerName: booking.customer_name,
      expiresAt: booking.expires_at,
    });

    const result = await Booking.findByPk(booking.id, {
      include: [
        {
          model: BookingSeat,
          as: 'booking_seats',
          include: [{ model: Seat, as: 'seat' }],
        },
      ],
    });

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
};

exports.confirmBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot confirm booking with status '${booking.status}'`,
      });
    }

    const { payment_method } = req.body;
    await booking.update({
      status: 'confirmed',
      payment_status: 'paid',
      payment_method: payment_method || booking.payment_method,
    });

    eventBus.emit('booking.confirmed', {
      bookingId: booking.id,
      bookingCode: booking.booking_code,
      customerName: booking.customer_name,
      customerEmail: booking.customer_email,
    });

    res.json({ success: true, message: 'Booking confirmed successfully', data: booking });
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel booking with status '${booking.status}'`,
      });
    }

    await booking.update({
      status: 'cancelled',
      payment_status: booking.payment_status === 'paid' ? 'refunded' : booking.payment_status,
    });

    eventBus.emit('booking.cancelled', {
      bookingId: booking.id,
      bookingCode: booking.booking_code,
    });

    res.json({ success: true, message: 'Booking cancelled successfully', data: booking });
  } catch (err) {
    next(err);
  }
};
