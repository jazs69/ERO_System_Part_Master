const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Part = require('./Part');

/**
 * AssemblyBOMItem Model - Represents a Bill of Materials item for an assembly
 * 
 * This model defines the relationship between parent assembly parts and their child components,
 * storing the quantity of each child part required in the assembly.
 * 
 * @typedef {Object} AssemblyBOMItem
 * @property {number} id - Unique identifier for the BOM item
 * @property {string} parentPartNo - Part number of the parent assembly
 * @property {string} childPartNo - Part number of the child component
 * @property {number} quantity - Quantity of child parts required in the assembly
 */
const AssemblyBOMItem = sequelize.define('AssemblyBOMItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  parentPartNo: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: Part,
      key: 'partNo'
    }
  },
  childPartNo: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: Part,
      key: 'partNo'
    }
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  }
}, {
  tableName: 'assembly_bom_items',
  timestamps: true
});

/**
 * Define model associations between Part and AssemblyBOMItem
 * 
 * These associations enable:
 * 1. Finding all components of an assembly (parent → childItems)
 * 2. Finding the parent assembly of a BOM item (BOM item → parent)
 * 3. Accessing the child part details from a BOM item (BOM item → child)
 */
Part.hasMany(AssemblyBOMItem, { as: 'childItems', foreignKey: 'parentPartNo' });
AssemblyBOMItem.belongsTo(Part, { as: 'parent', foreignKey: 'parentPartNo' });
AssemblyBOMItem.belongsTo(Part, { as: 'child', foreignKey: 'childPartNo' });

module.exports = AssemblyBOMItem;