const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

/**
 * Part Model - Represents a part in the manufacturing system
 * 
 * @typedef {Object} Part
 * @property {string} partNo - Unique identifier for the part
 * @property {string} description - Detailed description of the part
 * @property {string} section - Section specification (optional)
 * @property {number} thickness - Material thickness in mm (optional)
 * @property {number} cutLengthMm - Cut length in millimeters (optional)
 * @property {string} partType - Type of part: 'CTL' or 'Assembly'
 * @property {number} weight - Weight of the part in kg (optional)
 */
const Part = sequelize.define('Part', {
  partNo: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true
    }
  },
  description: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  section: {
    type: DataTypes.STRING,
    allowNull: true
  },
  thickness: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  cutLengthMm: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  partType: {
    type: DataTypes.ENUM('CTL', 'Assembly'),
    allowNull: false,
    validate: {
      isIn: [['CTL', 'Assembly']]
    }
  },
  weight: {
    type: DataTypes.FLOAT,
    allowNull: true
  }
}, {
  tableName: 'parts',
  timestamps: true
});

module.exports = Part;