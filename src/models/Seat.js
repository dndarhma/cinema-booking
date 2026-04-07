const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Seat = sequelize.define('Seat', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  hall_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  row: {
    type: DataTypes.STRING(2),
    allowNull: false,
    validate: { notEmpty: true },
  },
  number: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 },
  },
  type: {
    type: DataTypes.ENUM('regular', 'premium', 'vip'),
    defaultValue: 'regular',
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'seats',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    { unique: true, fields: ['hall_id', 'row', 'number'] },
  ],
});

module.exports = Seat;
