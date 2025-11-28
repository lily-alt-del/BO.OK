console.log("==========================================================");
console.log("DIAGNÓSTICO DE CAMINHO DO PROCESSO NODE.JS");
console.log("O Node.js está rodando a partir de:", process.cwd());
console.log("==========================================================");

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const db = require('./db/connection');

const app = express();
const PORT = 4000;

// =============================================================
//         GARANTIR QUE A PASTA /public/uploads EXISTE
// =============================================================
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log("📁 Pasta '/public/uploads' criada automaticamente.");
}

// =============================================================
//         MIDDLEWARES EM ORDEM CORRETA
// =============================================================

// 1. CORS
app.use(cors());

// 2. JSON + URLENCODED
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 3. SERVE UPLOADS PRIMEIRO (Importante!)
// A rota /uploads/arquivo.jpg funciona sem conflitarem.
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// 4. Depois, servir o resto da pasta 'public'
app.use(express.static(path.join(__dirname, 'public')));

// =============================================================
//                      ROTAS
// =============================================================
const livrosRoutes = require('./routes/livros');
const authRoutes = require('./routes/auth');

app.use('/livros', livrosRoutes);
app.use('/api', authRoutes);

app.get('/', (req, res) => {
    res.send("Servidor backend do BO.OK está funcionando!");
});

// =============================================================
//          INICIALIZAÇÃO + SINCRONIZAÇÃO DB
// =============================================================
db.authenticate()
  .then(() => {
    console.log("Conexão com o banco de dados bem-sucedida!");
    return db.sync({ alter: true });
  })
  .then(() => {
    console.log("Banco de dados sincronizado com sucesso!");
    app.listen(PORT, () => {
        console.log(`Servidor backend rodando em http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error("ERRO FATAL:", err);
  });

module.exports = app;
