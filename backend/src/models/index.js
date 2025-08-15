const Part = require('./Part');
const AssemblyBOMItem = require('./AssemblyBOMItem');
const { sequelize } = require('../config/db');

// Additional associations if needed can be defined here

module.exports = {
  Part,
  AssemblyBOMItem,
  sequelize
};