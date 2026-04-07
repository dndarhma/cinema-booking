const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const Ticket = sequelize.define('Ticket', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  booking_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  booking_seat_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  ticket_code: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    defaultValue: () => `TKT-${uuidv4().replace(/-/g, '').substring(0, 10).toUpperCase()}`,
  },
  status: {
    type: DataTypes.ENUM('active', 'used', 'expired', 'cancelled'),
    defaultValue: 'active',
  },
}, {
  tableName: 'tickets',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Ticket;
