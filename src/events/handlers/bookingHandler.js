const eventBus = require('../eventBus');
const { Booking, BookingSeat, Ticket } = require('../../models');
const { v4: uuidv4 } = require('uuid');

const BOOKING_EXPIRE_MS = 15 * 60 * 1000;

const expireTimers = new Map();

eventBus.on('booking.created', ({ bookingId, bookingCode, customerName, expiresAt }) => {
  console.log(`[EVENT] booking.created — Code: ${bookingCode}, Customer: ${customerName}, Expires at: ${expiresAt}`);

  const timer = setTimeout(async () => {
    try {
      const booking = await Booking.findByPk(bookingId);
      if (booking && booking.status === 'pending') {
        await booking.update({ status: 'expired' });

        const bookingSeats = await BookingSeat.findAll({ where: { booking_id: bookingId } });
        for (const bs of bookingSeats) {
          await Ticket.update({ status: 'expired' }, { where: { booking_seat_id: bs.id } });
        }

        console.log(`[EVENT] booking.expired — Code: ${bookingCode} has expired and seats released.`);
        eventBus.emit('booking.expired', { bookingId, bookingCode });
      }
    } catch (err) {
      console.error(`[EVENT] Error expiring booking ${bookingCode}:`, err.message);
    } finally {
      expireTimers.delete(bookingId);
    }
  }, BOOKING_EXPIRE_MS);

  expireTimers.set(bookingId, timer);
});

eventBus.on('booking.confirmed', async ({ bookingId, bookingCode, customerName, customerEmail }) => {
  console.log(`[EVENT] booking.confirmed — Code: ${bookingCode}, Customer: ${customerName}`);

  if (expireTimers.has(bookingId)) {
    clearTimeout(expireTimers.get(bookingId));
    expireTimers.delete(bookingId);
  }

  try {
    const bookingSeats = await BookingSeat.findAll({ where: { booking_id: bookingId } });

    const ticketPromises = bookingSeats.map((bs) =>
      Ticket.create({
        booking_id: bookingId,
        booking_seat_id: bs.id,
        ticket_code: `TKT-${uuidv4().replace(/-/g, '').substring(0, 10).toUpperCase()}`,
        status: 'active',
      })
    );

    const tickets = await Promise.all(ticketPromises);

    console.log(`[EVENT] ${tickets.length} ticket(s) generated for booking ${bookingCode}`);

    tickets.forEach((ticket) => {
      eventBus.emit('ticket.generated', {
        ticketId: ticket.id,
        ticketCode: ticket.ticket_code,
        bookingCode,
        customerName,
        customerEmail,
      });
    });
  } catch (err) {
    console.error(`[EVENT] Error generating tickets for booking ${bookingCode}:`, err.message);
  }
});

eventBus.on('booking.cancelled', async ({ bookingId, bookingCode }) => {
  console.log(`[EVENT] booking.cancelled — Code: ${bookingCode}`);

  if (expireTimers.has(bookingId)) {
    clearTimeout(expireTimers.get(bookingId));
    expireTimers.delete(bookingId);
  }

  try {
    await Ticket.update({ status: 'cancelled' }, { where: { booking_id: bookingId } });
    console.log(`[EVENT] Tickets for booking ${bookingCode} cancelled.`);
  } catch (err) {
    console.error(`[EVENT] Error cancelling tickets for booking ${bookingCode}:`, err.message);
  }
});

module.exports = { expireTimers };
