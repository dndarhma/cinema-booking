const { Ticket, Booking, BookingSeat, Seat, Showtime, Movie, Hall, Cinema } = require('../models');
const eventBus = require('../events/eventBus');

const ticketInclude = [
  {
    model: Booking,
    as: 'booking',
    include: [
      {
        model: Showtime,
        as: 'showtime',
        include: [
          { model: Movie, as: 'movie' },
          { model: Hall, as: 'hall', include: [{ model: Cinema, as: 'cinema' }] },
        ],
      },
    ],
  },
  {
    model: BookingSeat,
    as: 'booking_seat',
    include: [{ model: Seat, as: 'seat' }],
  },
];

exports.getAllTickets = async (req, res, next) => {
  try {
    const { status, booking_id } = req.query;
    const where = {};
    if (status) where.status = status;
    if (booking_id) where.booking_id = booking_id;

    const tickets = await Ticket.findAll({ where, include: ticketInclude, order: [['created_at', 'DESC']] });
    res.json({ success: true, data: tickets });
  } catch (err) {
    next(err);
  }
};

exports.getTicketById = async (req, res, next) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id, { include: ticketInclude });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    res.json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
};

exports.getTicketByCode = async (req, res, next) => {
  try {
    const ticket = await Ticket.findOne({
      where: { ticket_code: req.params.code },
      include: ticketInclude,
    });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    res.json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
};

exports.useTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id, { include: ticketInclude });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

    if (ticket.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: `Ticket cannot be used. Current status: '${ticket.status}'`,
      });
    }

    await ticket.update({ status: 'used' });

    const usedAt = new Date().toISOString();
    eventBus.emit('ticket.used', {
      ticketId: ticket.id,
      ticketCode: ticket.ticket_code,
      usedAt,
    });

    res.json({
      success: true,
      message: 'Ticket scanned successfully. Access granted.',
      data: { ...ticket.toJSON(), used_at: usedAt },
    });
  } catch (err) {
    next(err);
  }
};
