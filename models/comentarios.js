// models/comentarios.js
const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection'); // ← Mesmo caminho!

const Comentarios = sequelize.define('Comentarios', {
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
    texto: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    isDonoLivro: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    tableName: 'comentarios',
    timestamps: true
});

module.exports = Comentarios;