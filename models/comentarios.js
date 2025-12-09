// models/comentarios.js - ATUALIZADO COM RESPOSTAS
const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');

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
        allowNull: false
    },
    isDonoLivro: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    // Para respostas - SEM FOREIGN KEY
    comentarioPaiId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    profundidade: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
            max: 5
        }
    }
}, {
    tableName: 'comentarios',
    timestamps: true
});

module.exports = Comentarios;