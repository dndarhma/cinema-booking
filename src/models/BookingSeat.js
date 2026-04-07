const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BookingSeat = sequelize.define('BookingSeat', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  booking_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  showtime_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  seat_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
}, {
  tableName: 'booking_seats',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    { unique: true, fields: ['showtime_id', 'seat_id'] },
  ],
});

module.exports = BookingSeat;
