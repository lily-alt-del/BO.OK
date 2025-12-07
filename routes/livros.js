// routes/livros.js - VERSÃO PARA SEU SISTEMA JSON DE USUÁRIOS
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const Livros = require('../models/livros');
const Avaliacoes = require('../models/avaliacao');
const Comentarios = require('../models/comentarios');
const authMiddleware = require('../middleware/auth');

// Função para ler usuários do JSON
const readUsersDB = () => {
    try {
        const dbPath = path.join(__dirname, '..', 'users.json');
        return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    } catch {
        return { users: [] };
    }
};

// Buscar usuário por ID no JSON
const findUserById = (userId) => {
    const db = readUsersDB();
    const user = db.users.find(u => u.id.toString() === userId.toString());
    return user;
};

// Configuração do multer (sua configuração atual)
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, '..', 'public', 'uploads');
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'livro-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// ====================================================
// SUAS ROTAS EXISTENTES (MANTENHA COMO ESTÃO)
// ====================================================

router.post('/add', authMiddleware, upload.single('imagem'), async (req, res) => {
    try {
        const userId = req.user.id;
        const {
            titulo, ano_lancamento, autor, Pais, lingua_matris,
            duracao_leitura, editora, paginas, descricao_livro,
        } = req.body;
        
        const imagem_url = req.file ? `/uploads/${req.file.filename}` : null;

        const livro = await Livros.create({
            titulo, ano_lancamento, autor, Pais, lingua_matris,
            duracao_leitura, editora, paginas, descricao_livro,
            imagem_url,
            criadoPor: userId
        });

        return res.status(201).json({
            message: "Livro criado com sucesso!",
            livro
        });

    } catch (err) {
        console.log("ERRO AO CRIAR O LIVRO:", err);
        return res.status(500).json({ error: "Erro ao criar livro." });
    }
});

router.get('/meus-livros', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const livros = await Livros.findAll({
            where: { criadoPor: userId },
            order: [['createdAt', 'DESC']]
        });
        return res.status(200).json(livros);
    } catch (error) {
        console.error("Erro ao buscar livros do usuário:", error);
        return res.status(500).json({
            message: "Erro interno ao buscar livros."
        });
    }
});

router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const livroId = req.params.id;
        const livro = await Livros.findByPk(livroId);
        
        if (!livro) {
            return res.status(404).json({ 
                message: "Livro não encontrado." 
            });
        }

        return res.status(200).json(livro);
    } catch (error) {
        console.error("Erro ao buscar livro:", error);
        return res.status(500).json({ 
            message: "Erro interno ao buscar livro." 
        });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const livroId = req.params.id;

        const livro = await Livros.findByPk(livroId);

        if (!livro) {
            return res.status(404).json({ message: "Livro não encontrado." });
        }

        if (livro.criadoPor !== userId) {
            return res.status(403).json({ 
                message: "Acesso negado. Você não tem permissão para deletar este livro." 
            });
        }

        await livro.destroy();
        return res.status(200).json({ message: "Livro deletado com sucesso!" });

    } catch (error) {
        console.error("Erro ao deletar o livro:", error);
        return res.status(500).json({ 
            message: "Erro interno ao deletar o livro." 
        });
    }
});

// ====================================================
// ROTAS PARA AVALIAÇÕES (AJUSTADAS PARA SEU SISTEMA)
// ====================================================

// GET /:id/avaliacao - Buscar avaliação do usuário
router.get('/:id/avaliacao', authMiddleware, async (req, res) => {
    try {
        const avaliacao = await Avaliacoes.findOne({
            where: {
                livroId: req.params.id,
                userId: req.user.id
            }
        });

        res.json({
            avaliacao: avaliacao ? avaliacao.estrelas : 0
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar avaliação' });
    }
});

// POST /:id/avaliacao - Adicionar/atualizar avaliação (AGORA TODOS PODEM)
router.post('/:id/avaliacao', authMiddleware, async (req, res) => {
    try {
        const { estrelas } = req.body;
        
        // Validação
        if (!estrelas || estrelas < 1 || estrelas > 5) {
            return res.status(400).json({ message: 'Avaliação deve ser entre 1 e 5 estrelas' });
        }

        // Verifica se o livro existe
        const livro = await Livros.findByPk(req.params.id);
        if (!livro) {
            return res.status(404).json({ message: 'Livro não encontrado' });
        }

        // REMOVEMOS A RESTRIÇÃO: Agora qualquer usuário logado pode avaliar

        // Busca ou cria avaliação
        const [avaliacao, created] = await Avaliacoes.findOrCreate({
            where: {
                livroId: req.params.id,
                userId: req.user.id
            },
            defaults: { estrelas }
        });

        if (!created) {
            avaliacao.estrelas = estrelas;
            await avaliacao.save();
        }

        res.json({ 
            message: created ? 'Avaliação criada!' : 'Avaliação atualizada!',
            estrelas 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao salvar avaliação' });
    }
});

// GET /:id/media-avaliacoes - Calcular média (mantém igual)
router.get('/:id/media-avaliacoes', authMiddleware, async (req, res) => {
    try {
        const avaliacoes = await Avaliacoes.findAll({
            where: { livroId: req.params.id },
            attributes: ['estrelas']
        });

        if (avaliacoes.length === 0) {
            return res.json({ media: 0, totalAvaliacoes: 0 });
        }

        // Calcula média
        const soma = avaliacoes.reduce((total, av) => total + av.estrelas, 0);
        const media = soma / avaliacoes.length;

        res.json({
            media: parseFloat(media.toFixed(1)),
            totalAvaliacoes: avaliacoes.length
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao calcular média' });
    }
});

// ====================================================
// ROTAS PARA COMENTÁRIOS (AJUSTADAS PARA SEU SISTEMA)
// ====================================================

// GET /:id/comentarios - Buscar comentários do livro
router.get('/:id/comentarios', authMiddleware, async (req, res) => {
    try {
        const comentarios = await Comentarios.findAll({
            where: { livroId: req.params.id },
            order: [['createdAt', 'DESC']]
        });

        // Para cada comentário, busca o usuário no JSON
        const comentariosCompletos = await Promise.all(
            comentarios.map(async (comentario) => {
                const usuario = findUserById(comentario.userId);
                
                // Verifica se é dono do livro
                const livro = await Livros.findByPk(comentario.livroId);
                const isDonoLivro = livro && livro.criadoPor === comentario.userId;

                return {
                    id: comentario.id,
                    texto: comentario.texto,
                    criadoEm: comentario.createdAt,
                    usuario: {
                        id: usuario?.id || comentario.userId,
                        nome: usuario?.name || 'Usuário desconhecido',
                        isDonoLivro: isDonoLivro || comentario.isDonoLivro
                    }
                };
            })
        );

        res.json(comentariosCompletos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar comentários' });
    }
});

// POST /:id/comentarios - Adicionar comentário
router.post('/:id/comentarios', authMiddleware, async (req, res) => {
    try {
        const { texto } = req.body;

        if (!texto || texto.trim().length === 0) {
            return res.status(400).json({ message: 'Comentário vazio' });
        }

        if (texto.length > 500) {
            return res.status(400).json({ message: 'Máximo 500 caracteres' });
        }

        const livro = await Livros.findByPk(req.params.id);
        if (!livro) {
            return res.status(404).json({ message: 'Livro não encontrado' });
        }

        // Verifica se é dono do livro
        const isDonoLivro = livro.criadoPor === req.user.id;

        const comentario = await Comentarios.create({
            livroId: req.params.id,
            userId: req.user.id,
            texto: texto.trim(),
            isDonoLivro
        });

        // Busca dados do usuário no JSON
        const usuario = findUserById(req.user.id);

        res.status(201).json({
            message: 'Comentário adicionado!',
            comentario: {
                id: comentario.id,
                texto: comentario.texto,
                criadoEm: comentario.createdAt,
                usuario: {
                    id: usuario?.id || req.user.id,
                    nome: usuario?.name || 'Usuário',
                    isDonoLivro
                }
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao adicionar comentário' });
    }
});

// DELETE /comentarios/:id - Remover comentário
router.delete('/comentarios/:id', authMiddleware, async (req, res) => {
    try {
        const comentario = await Comentarios.findByPk(req.params.id);
        
        if (!comentario) {
            return res.status(404).json({ message: 'Comentário não encontrado' });
        }

        const livro = await Livros.findByPk(comentario.livroId);
        const isDonoComentario = comentario.userId === req.user.id;
        const isDonoLivro = livro && livro.criadoPor === req.user.id;

        if (!isDonoComentario && !isDonoLivro) {
            return res.status(403).json({ message: 'Sem permissão' });
        }

        await comentario.destroy();
        res.json({ message: 'Comentário excluído!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao excluir comentário' });
    }
});

module.exports = router;