const { Sequelize, DataTypes } = require('sequelize');

const db = require('../db/connection');

const Livro = db.define('livro', {
    titulo : DataTypes.STRING,
    ano_lancamento: { type: DataTypes.INTEGER, allowNull: false },
    autor: DataTypes.STRING,
    Pais: DataTypes.STRING,
    lingua_matris: { type: DataTypes.STRING, allowNull: false },
    duracao_leitura: DataTypes.STRING,
    editora: DataTypes.STRING,
    paginas: DataTypes.INTEGER,
    descricao_livro: DataTypes.STRING,
    imagem_url: {
        type: DataTypes.STRING,
        allowNull: true 
    },
    criadoPor: { 
        type: DataTypes.INTEGER, 
        allowNull: false
    },
}, { timestamps: true,

});

module.exports = Livro;