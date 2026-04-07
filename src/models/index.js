const sequelize = require('../config/database');

const Movie = require('./Movie');
const Cinema = require('./Cinema');
const Hall = require('./Hall');
const Seat = require('./Seat');
const Showtime = require('./Showtime');
const Booking = require('./Booking');
const BookingSeat = require('./BookingSeat');
const Ticket = require('./Ticket');

Cinema.hasMany(Hall, { foreignKey: 'cinema_id', as: 'halls' });
Hall.belongsTo(Cinema, { foreignKey: 'cinema_id', as: 'cinema' });

Hall.hasMany(Seat, { foreignKey: 'hall_id', as: 'seats' });
Seat.belongsTo(Hall, { foreignKey: 'hall_id', as: 'hall' });

Movie.hasMany(Showtime, { foreignKey: 'movie_id', as: 'showtimes' });
Showtime.belongsTo(Movie, { foreignKey: 'movie_id', as: 'movie' });

Hall.hasMany(Showtime, { foreignKey: 'hall_id', as: 'showtimes' });
Showtime.belongsTo(Hall, { foreignKey: 'hall_id', as: 'hall' });

Showtime.hasMany(Booking, { foreignKey: 'showtime_id', as: 'bookings' });
Booking.belongsTo(Showtime, { foreignKey: 'showtime_id', as: 'showtime' });

Booking.hasMany(BookingSeat, { foreignKey: 'booking_id', as: 'booking_seats' });
BookingSeat.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

Showtime.hasMany(BookingSeat, { foreignKey: 'showtime_id', as: 'booking_seats' });
BookingSeat.belongsTo(Showtime, { foreignKey: 'showtime_id', as: 'showtime' });

Seat.hasMany(BookingSeat, { foreignKey: 'seat_id', as: 'booking_seats' });
BookingSeat.belongsTo(Seat, { foreignKey: 'seat_id', as: 'seat' });

BookingSeat.hasOne(Ticket, { foreignKey: 'booking_seat_id', as: 'ticket' });
Ticket.belongsTo(BookingSeat, { foreignKey: 'booking_seat_id', as: 'booking_seat' });

Booking.hasMany(Ticket, { foreignKey: 'booking_id', as: 'tickets' });
Ticket.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

async function initModels() {
  await sequelize.sync();
}

module.exports = {
  sequelize,
  initModels,
  Movie,
  Cinema,
  Hall,
  Seat,
  Showtime,
  Booking,
  BookingSeat,
  Ticket,
};
