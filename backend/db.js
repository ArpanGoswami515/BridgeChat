// Import Sequelize constructor from sequelize package
const { Sequelize } = require('sequelize');

// Create a new Sequelize instance using environment variables for configuration
const sequelize = new Sequelize(
  process.env.DB_NAME,   // Database name
  process.env.DB_USER,   // Database user
  process.env.DB_PASS,   // Database password
  {
    host: process.env.DB_HOST, // Database host
    dialect: 'postgres'        // Database dialect
  }
);

// Export the sequelize instance for use in other modules
module.exports = sequelize;
