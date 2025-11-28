// Em routes/auth.js (Versão Final e Corrigida)

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const multer = require('multer'); 
const authMiddleware = require('../middleware/auth');

const dbPath = path.join(__dirname, '..', 'users.json');

// Função para ler o banco de dados
const readDB = () => {
    try { return JSON.parse(fs.readFileSync(dbPath, 'utf-8')); }
    catch (e) { return { users: [], nextId: 1 }; }
  };
  
  module.exports = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'Token não enviado' });
  
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ message: 'Formato de token inválido' });
  
    const token = parts[1];
    // formato esperado: fake-token-for-user-<id>
    const match = token.match(/^fake-token-for-user-(\d+)$/);
    if (!match) return res.status(401).json({ message: 'Token inválido' });
  
    const userId = parseInt(match[1], 10);
    const db = readDB();
    const user = db.users.find(u => u.id === userId);
    if (!user) return res.status(401).json({ message: 'Usuário não encontrado para esse token' });
  
    // proteja dados sensíveis: remova senha antes de anexar
    const safeUser = { ...user };
    delete safeUser.password;
  
    req.user = safeUser;
    next();
  };
// ===========================================================
//      A CORREÇÃO CRÍTICA ESTÁ AQUI
// ===========================================================
/**
 * Função para escrever os dados de volta no arquivo JSON.
 * @param {object} db - O objeto de banco de dados a ser salvo.
 */
const writeDB = (db) => {
    const tmpPath = dbPath + '.tmp';
    try {
      fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
      fs.renameSync(tmpPath, dbPath); // operação atômica na maioria dos sistemas
    } catch (error) {
      console.error("ERRO CRÍTICO: Falha ao escrever em 'users.json'.", error);
      // tenta remover tmp se existir
      try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch(e) {}
      throw error;
    }
  };
// ===========================================================


// Configuração do Multer para imagens de perfil (já estava bom)
const profileImageStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'public', 'uploads')),
    filename: (req, file, cb) => {
      const uniqueSuffix = `user-${req.user.id}-${Date.now()}`;
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const uploadProfileImage = multer({ storage: profileImageStorage });


// ROTA DE CADASTRO
router.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios." });
    }
    const db = readDB();
    if (db.users.some(u => u.email === email)) {
        return res.status(409).json({ message: "Este email já está em uso." });
    }
    const newUser = { id: db.nextId, name, email, password, bio: '', apfs: '', avatarUrl: null, coverUrl: null };
    db.users.push(newUser);
    db.nextId++;
    writeDB(db); // ✅ Agora esta função existe!
    
    const token = `fake-token-for-user-${newUser.id}`;
    res.status(201).json({ 
        message: "...", 
        token: token, 
        user: { id, name, email }
    });
});

// ROTA DE LOGIN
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
    res.status(200).json({ message: "Login bem-sucedido!", token });
});

// ROTA DE PERFIL (GET)
router.get('/profile', authMiddleware, (req, res) => {
    // O authMiddleware já encontrou o usuário e o anexou a req.user
    // Apenas retornamos os dados do usuário.
    res.status(200).json(req.user);
});

// ROTA DE ATUALIZAÇÃO DE PERFIL (PUT)
router.put('/profile', authMiddleware, (req, res) => {
    try {
        const { name, bio, apfs } = req.body;
        const userId = req.user.id;

        const db = readDB();
        const userIndex = db.users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return res.status(404).json({ message: "Usuário não encontrado." });
        }

        db.users[userIndex].name = name ?? db.users[userIndex].name;
        db.users[userIndex].bio = bio ?? db.users[userIndex].bio;
        db.users[userIndex].apfs = apfs ?? db.users[userIndex].apfs;

        writeDB(db); // ✅ Agora esta função existe!

        res.status(200).json(db.users[userIndex]);

    } catch (error) {
        console.error("Erro ao atualizar perfil:", error);
        res.status(500).json({ message: "Erro interno ao atualizar perfil." });
    }
});

// ROTAS DE UPLOAD DE IMAGEM (já estavam boas)
const handleImageUpload = (field) => (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "Nenhum arquivo enviado." });
        const userId = req.user.id;
        const imageUrl = `/uploads/${req.file.filename}`;
        const db = readDB();
        const userIndex = db.users.findIndex(u => u.id === userId);
        if (userIndex === -1) return res.status(404).json({ message: "Usuário não encontrado." });
        db.users[userIndex][field] = imageUrl;
        writeDB(db); // ✅ Agora esta função existe!
        res.status(200).json(db.users[userIndex]);
    } catch (error) {
        console.error(`Erro ao fazer upload de ${field}:`, error);
        res.status(500).json({ message: `Erro interno ao fazer upload de ${field}.` });
    }
};

router.post('/profile/avatar', authMiddleware, uploadProfileImage.single('avatar'), handleImageUpload('avatarUrl'));
router.post('/profile/cover', authMiddleware, uploadProfileImage.single('cover'), handleImageUpload('coverUrl'));

module.exports = router;
