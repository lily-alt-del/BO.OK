// db/connection.js
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './app.db', // ou outro caminho
    logging: false,
});

module.exports = sequelize;