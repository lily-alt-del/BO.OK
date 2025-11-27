const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const multer = require('multer'); 
const authMiddleware = require('../middleware/auth'); // E do nosso middleware de autenticação

// Caminho para o nosso "banco de dados" de usuários
const dbPath = path.join(__dirname, '..', 'users.json');

// Funções para ler e escrever no arquivo JSON
const readDB = () => {
  try {
    // Tenta ler o arquivo
    const data = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // Se a leitura falhar (ex: arquivo não existe), 
    // retorna uma estrutura de banco de dados vazia em vez de quebrar.
    console.log("Aviso: Não foi possível ler 'users.json'. Retornando DB vazio. Erro:", error.code);
    return { users: [], nextId: 1 };
  }
};

const profileImageStorage = multer.diskStorage({
    destination: function (req, file, cb) {
      // Salva na mesma pasta de uploads
      cb(null, path.join(__dirname, '..', 'public', 'uploads'));
    },
    filename: function (req, file, cb) {
      // Cria um nome de arquivo único para evitar conflitos
      const uniqueSuffix = `user-${req.user.id}-${Date.now()}`;
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });
  const uploadProfileImage = multer({ storage: profileImageStorage });


// ROTA DE CADASTRO: POST /api/register
router.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios." });
    }
    const db = readDB();
    if (db.users.some(u => u.email === email)) {
        return res.status(409).json({ message: "Este email já está em uso." });
    }
    const newUser = { id: db.nextId, name, email, password };
    db.users.push(newUser);
    db.nextId++;
    writeDB(db);
    const token = `fake-token-for-user-${newUser.id}`;
    res.status(200).json({ 
    message: "Login bem-sucedido!", 
    token: token, 
    user: { id: user.id, name: user.name, email: user.email } 
});

});

// ROTA DE LOGIN: POST /api/login
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "Email e senha são obrigatórios." });
    }
    const db = readDB();
    const user = db.users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(401).json({ message: "Email ou senha inválidos." });
    }
    const token = `fake-token-for-user-${user.id}`;
    res.status(200).json({ message: "Login bem-sucedido!", token, user: { id: user.id, name: user.name, email: user.email } });
});

// ROTA DE PERFIL: GET /api/profile
router.get('/profile', (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: "Token não fornecido." });
    const db = readDB();
    const userId = parseInt(token.split('-').pop());
    const user = db.users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ message: "Usuário do token não encontrado." });
    res.status(200).json({ id: user.id, name: user.name, email: user.email });
});

router.put('/profile', authMiddleware, (req, res) => {
    try {
        const { name, bio, apfs } = req.body;
        const userId = req.user.id;

        const db = readDB();
        const userIndex = db.users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return res.status(404).json({ message: "Usuário não encontrado." });
        }

        // Atualiza os dados do usuário
        db.users[userIndex].name = name || db.users[userIndex].name;
        db.users[userIndex].bio = bio || db.users[userIndex].bio;
        db.users[userIndex].apfs = apfs || db.users[userIndex].apfs;

        writeDB(db);

        // Retorna o usuário atualizado
        res.status(200).json(db.users[userIndex]);

    } catch (error) {
        console.error("Erro ao atualizar perfil:", error);
        res.status(500).json({ message: "Erro interno ao atualizar perfil." });
    }
});

// ===========================================================
//      NOVAS ROTAS: UPLOAD DE IMAGEM DE PERFIL E CAPA
// ===========================================================
const handleImageUpload = (field) => (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Nenhum arquivo enviado." });
        }

        const userId = req.user.id;
        const imageUrl = `/uploads/${req.file.filename}`;

        const db = readDB();
        const userIndex = db.users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return res.status(404).json({ message: "Usuário não encontrado." });
        }

        // Atualiza o campo da imagem correspondente
        db.users[userIndex][field] = imageUrl;
        writeDB(db);

        res.status(200).json(db.users[userIndex]);

    } catch (error) {
        console.error(`Erro ao fazer upload de ${field}:`, error);
        res.status(500).json({ message: `Erro interno ao fazer upload de ${field}.` });
    }
};

// Rota para a foto de perfil (avatar)
router.post('/profile/avatar', authMiddleware, uploadProfileImage.single('avatar'), handleImageUpload('avatarUrl'));

// Rota para a imagem de capa
router.post('/profile/cover', authMiddleware, uploadProfileImage.single('cover'), handleImageUpload('coverUrl'));


// Exporta o router para o app.js poder usá-lo
module.exports = router;