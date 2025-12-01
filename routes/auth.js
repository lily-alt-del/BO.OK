const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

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
//   LOGIN (FALTAVA!)
// =============================================
router.post('/login', async (req, res) => {
  console.log("📥 Recebendo requisição de login:", req.body);
  
  try {
    const { email, password } = req.body;

    // 1. Ler banco de dados
    const db = readDB();
    
    // 2. Buscar usuário pelo email
    const user = db.users.find(u => u.email === email);
    
    if (!user) {
      console.log("❌ Usuário não encontrado:", email);
      return res.status(401).json({ message: 'Email ou senha incorretos' });
    }

    // 3. Verificar senha (se estiver usando bcrypt)
    // Se você NÃO estiver usando bcrypt, pode comparar diretamente
    let validPassword;
    
    if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
      // Senha está hasheada com bcrypt
      validPassword = await bcrypt.compare(password, user.password);
    } else {
      // Senha em texto plano (para desenvolvimento apenas!)
      validPassword = (password === user.password);
    }
    
    if (!validPassword) {
      console.log("❌ Senha incorreta para:", email);
      return res.status(401).json({ message: 'Email ou senha incorretos' });
    }

    // 4. Gerar token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || 'seu-segredo-super-secreto-aqui',
      { expiresIn: '24h' }
    );

    console.log("✅ Login bem-sucedido para:", email);
    
    res.json({
      success: true,
      message: 'Login realizado com sucesso!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl || null,
        bio: user.bio || null,
        apfs: user.apfs || null
      }
    });

  } catch (error) {
    console.error("🔥 Erro no login:", error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// =============================================
//   REGISTRO (FALTAVA!)
// =============================================
router.post('/register', async (req, res) => {
  console.log("📥 Recebendo requisição de registro:", req.body);
  
  try {
    const { name, email, password } = req.body;

    // 1. Ler banco de dados
    const db = readDB();
    
    // 2. Verificar se usuário já existe
    const existingUser = db.users.find(u => u.email === email);
    
    if (existingUser) {
      return res.status(400).json({ message: 'Email já cadastrado' });
    }

    // 3. Hash da senha (ou salvar em texto plano para desenvolvimento)
    let hashedPassword;
    
    if (process.env.NODE_ENV === 'production') {
      hashedPassword = await bcrypt.hash(password, 10);
    } else {
      hashedPassword = password; // Para desenvolvimento
    }

    // 4. Criar novo usuário
    const newUser = {
      id: Date.now().toString(), // ID simples
      name,
      email,
      password: hashedPassword,
      bio: "",
      apfs: "",
      avatarUrl: null,
      coverUrl: null,
      createdAt: new Date().toISOString()
    };

    // 5. Adicionar ao banco de dados
    db.users.push(newUser);
    writeDB(db);

    // 6. Gerar token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email },
      process.env.JWT_SECRET || 'seu-segredo-super-secreto-aqui',
      { expiresIn: '24h' }
    );

    console.log("✅ Registro bem-sucedido para:", email);
    
    res.json({
      success: true,
      message: 'Usuário criado com sucesso!',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatarUrl: newUser.avatarUrl,
        bio: newUser.bio,
        apfs: newUser.apfs
      }
    });

  } catch (error) {
    console.error("🔥 Erro no registro:", error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// =============================================
//   ATUALIZAR TEXTO (JÁ EXISTIA)
// =============================================
router.put('/profile', authMiddleware, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);

  if (!user) return res.status(404).json({ message: "Usuário não encontrado" });

  user.name = req.body.name ?? user.name;
  user.bio = req.body.bio ?? user.bio;
  user.apfs = req.body.apfs ?? user.apfs;

  writeDB(db);

  res.json({ message: "Dados atualizados!", user });
});

// =============================================
// STORAGE (JÁ EXISTIA)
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
//   FOTO DE PERFIL (JÁ EXISTIA)
// =============================================
router.post('/profile/avatar', authMiddleware, upload.single('avatar'), (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);

  user.avatarUrl = `/uploads/${req.file.filename}`;
  writeDB(db);

  res.json({ message: "Avatar atualizado!", avatarUrl: user.avatarUrl });
});

// =============================================
//   IMAGEM DE CAPA (JÁ EXISTIA)
// =============================================
router.post('/profile/cover', authMiddleware, upload.single('cover'), (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);

  user.coverUrl = `/uploads/${req.file.filename}`;
  writeDB(db);

  res.json({ message: "Capa atualizada!", coverUrl: user.coverUrl });
});

// =============================================
//   PEGAR PERFIL COMPLETO (JÁ EXISTIA)
// =============================================
router.get('/profile', authMiddleware, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);

  res.json(user);
});

console.log("✅ Rotas de autenticação carregadas:");
console.log("   POST /api/login");
console.log("   POST /api/register");
console.log("   GET /api/profile");
console.log("   PUT /api/profile");
console.log("   POST /api/profile/avatar");
console.log("   POST /api/profile/cover");

module.exports = router;