const Sequelize = require('sequelize');

const db = require('../db/conection');

const Livro = db.define('livro', {
    titulo : {
        type: DataTypes.STRING,
    },

    ano_lancamento: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    autor: {
        type: DataTypes.STRING,
    },

    Pais: {
        type: DataTypes.STRING,
    },

    lingua_matris: {
        type: DataTypes.STRING,
        allowNull: false
    },

    duracao_leitura: {
        type: DataTypes.STRING,
    },

    editora: {
        type: DataTypes.STRING,
    },

    paginas: {
        type: DataTypes.INTEGER,
    },

    descricao_livro: {
        type: DataTypes.STRING,
    },

    novo_livro: {
        type: DataTypes.INTEGER,
    }


});

modules.exports = Livro;