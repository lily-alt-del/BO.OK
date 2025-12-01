// middleware/auth.js
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  console.log('🔐 Middleware de autenticação chamado para:', req.url);
  
  // 1. Pega o cabeçalho de autorização
  const authHeader = req.headers['authorization'];
  console.log('📨 Authorization header:', authHeader);
  
  // 2. Extrai o token (formato: "Bearer TOKEN")
  const token = authHeader && authHeader.split(' ')[1];

  // 3. Se não houver token, bloqueia a requisição
  if (!token) {
    console.log('❌ Nenhum token fornecido');
    return res.status(401).json({ 
      success: false,
      message: "Acesso negado. Nenhum token fornecido." 
    });
  }

  console.log('✅ Token recebido:', token.substring(0, 20) + '...');

  try {
    // 4. Verifica o token JWT
    const secret = process.env.JWT_SECRET || 'seu-segredo-super-secreto-aqui';
    console.log('🔑 Usando segredo:', secret.substring(0, 10) + '...');
    
    const decoded = jwt.verify(token, secret);
    console.log('✅ Token válido para usuário:', decoded.email);
    
    // 5. Anexa o usuário ao objeto 'req'
    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email
    };

    // 6. Chama a próxima função
    next();

  } catch (error) {
    console.log('❌ Erro ao verificar token:', error.message);
    
    let message = "Token inválido.";
    if (error.name === 'TokenExpiredError') {
      message = "Token expirado.";
    }
    
    res.status(401).json({ 
      success: false,
      message 
    });
  }
};

module.exports = authMiddleware;