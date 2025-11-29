const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const dbPath = path.join(__dirname, '..', 'users.json');

const readDB = () => {
  try {
    return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  } catch {
    return { users: [] };
  }
};

const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

// =============================================
// STORAGE
// =============================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', 'public', 'uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${req.user.id}-${file.fieldname}${ext}`);
  }
});

const upload = multer({ storage });

// =============================================
//   ATUALIZAR TEXTO
// =============================================
router.put('/profile', authMiddleware, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);

  if (!user) return res.status(404).json({ message: "Usuário não encontrado" });

  user.name = req.body.name ?? user.name;
  user.bio = req.body.bio ?? user.bio;
  user.apfs = req.body.apfs ?? user.apfs;

  // salva
  writeDB(db);

  res.json({ message: "Dados atualizados!", user });
});

// =============================================
//   FOTO DE PERFIL
// =============================================
router.post('/profile/avatar', authMiddleware, upload.single('avatar'), (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);

  user.avatarUrl = `/uploads/${req.file.filename}`;
  writeDB(db);

  res.json({ message: "Avatar atualizado!", avatarUrl: user.avatarUrl });
});

// =============================================
//   IMAGEM DE CAPA
// =============================================
router.post('/profile/cover', authMiddleware, upload.single('cover'), (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);

  user.coverUrl = `/uploads/${req.file.filename}`;
  writeDB(db);

  res.json({ message: "Capa atualizada!", coverUrl: user.coverUrl });
});

// =============================================
//   PEGAR PERFIL COMPLETO
// =============================================
router.get('/profile', authMiddleware, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);

  res.json(user);
});

module.exports = router;
