console.log("==========================================================");
console.log("DIAGNÓSTICO DE CAMINHO DO PROCESSO NODE.JS");
console.log("O Node.js está rodando a partir de:", process.cwd());
console.log("==========================================================");
// =================================================================

const express = require('express');
const cors = require('cors'); // Certifique-se de que está importado
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./db/connection');

const app = express();
const PORT = 4000;

// =================================================================
//      MIDDLEWARES - A ORDEM É IMPORTANTE!
// =================================================================

// 1. CORS: Deve vir primeiro!
// Isso garante que o servidor responda corretamente às requisições OPTIONS do navegador.
app.use(cors());

// 2. Body Parsers: Para entender JSON e dados de formulário.
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// 3. Servir arquivos estáticos (como as imagens dos livros)
// A pasta 'public' deve estar na raiz do seu projeto back-end.
app.use(express.static(path.join(__dirname, 'public')));


// --- Definição das Rotas ---
const livrosRoutes = require('./routes/livros');
const authRoutes = require('./routes/auth');

app.use('/livros', livrosRoutes);
app.use('/api', authRoutes);

// Rota de teste
app.get('/', (req, res) => {
    res.send("Servidor backend do BO.OK está funcionando!");
});

// --- Inicialização do Servidor e Sincronização do DB ---
db.authenticate()
  .then(() => {
    console.log("Conexão com o banco de dados bem-sucedida!");
    return db.sync({ alter: true });
  })
  .then(() => {
    console.log("Banco de dados sincronizado com sucesso!");
    app.listen(PORT, () => {
        console.log(`Servidor backend rodando em http://localhost:${PORT}` );
    });
  })
  .catch(err => {
    console.error("ERRO FATAL:", err);
  });

module.exports = app;
