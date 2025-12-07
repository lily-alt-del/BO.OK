// models/avaliacoes.js
const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection'); // ← Caminho correto!

const Avaliacoes = sequelize.define('Avaliacoes', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    livroId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    estrelas: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 5
        }
    }
}, {
    tableName: 'avaliacoes',
    timestamps: true
});


module.exports = Avaliacoes;