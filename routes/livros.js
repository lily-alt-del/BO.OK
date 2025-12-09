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


// PUT /:id - Atualizar livro
router.put('/:id', authMiddleware, upload.single('imagem'), async (req, res) => {
    try {
        const userId = req.user.id;
        const livroId = req.params.id;
        
        const {
            titulo, ano_lancamento, autor, Pais, lingua_matris,
            duracao_leitura, editora, paginas, descricao_livro,
        } = req.body;

        // Busca o livro
        const livro = await Livros.findByPk(livroId);
        
        if (!livro) {
            return res.status(404).json({ 
                message: "Livro não encontrado." 
            });
        }

        // Verifica se o usuário é o dono do livro
        if (livro.criadoPor !== userId) {
            return res.status(403).json({ 
                message: "Acesso negado. Você não tem permissão para editar este livro." 
            });
        }

        // Validações básicas
        if (paginas && parseInt(paginas, 10) < 1) {
            return res.status(400).json({ 
                message: "O número de páginas não pode ser menor que 1." 
            });
        }
        
        if (ano_lancamento && parseInt(ano_lancamento, 10) < 1) {
            return res.status(400).json({ 
                message: "O ano de lançamento não pode ser menor que 1." 
            });
        }

        // Atualiza os dados do livro
        livro.titulo = titulo || livro.titulo;
        livro.ano_lancamento = ano_lancamento || livro.ano_lancamento;
        livro.autor = autor || livro.autor;
        livro.Pais = Pais || livro.Pais;
        livro.lingua_matris = lingua_matris || livro.lingua_matris;
        livro.duracao_leitura = duracao_leitura || livro.duracao_leitura;
        livro.editora = editora || livro.editora;
        livro.paginas = paginas || livro.paginas;
        livro.descricao_livro = descricao_livro || livro.descricao_livro;

        // Se uma nova imagem foi enviada, atualiza
        if (req.file) {
            livro.imagem_url = `/uploads/${req.file.filename}`;
        }

        await livro.save();

        return res.status(200).json({
            message: "Livro atualizado com sucesso!",
            livro
        });

    } catch (err) {
        console.log("ERRO AO ATUALIZAR O LIVRO:", err);
        return res.status(500).json({ 
            error: "Erro ao atualizar livro." 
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
// ROTA DELETE URGENTE - coloque no seu routes/livros.js
// NO SEU routes/livros.js - SUBSTITUA a rota DELETE por esta:
router.delete('/comentarios/:id', authMiddleware, async (req, res) => {
    console.log(`🗑️  DELETE - ID: ${req.params.id}, User: ${req.user.id}`);
    
    const sequelize = require('../db/connection');
    
    try {
        // === 1. BUSCAR COMENTÁRIO ===
        console.log('1. Buscando comentário...');
        const comentarioResult = await sequelize.query(
            'SELECT * FROM comentarios WHERE id = ?',
            { replacements: [req.params.id] }
        );
        
        // Acessar CORRETAMENTE: result[0] contém os dados
        const comentarios = comentarioResult[0];
        console.log('Resultado da busca:', comentarios);
        
        if (!comentarios || comentarios.length === 0) {
            console.log('❌ Comentário não encontrado');
            return res.status(404).json({ 
                success: false, 
                message: 'Comentário não encontrado' 
            });
        }
        
        const comentario = comentarios[0];
        console.log('Comentário encontrado:', comentario);
        
        // === 2. BUSCAR LIVRO ===
        console.log('2. Buscando livro...');
        const livroResult = await sequelize.query(
            'SELECT * FROM livros WHERE id = ?',
            { replacements: [comentario.livroId] }
        );
        
        const livros = livroResult[0];
        
        if (!livros || livros.length === 0) {
            console.log('❌ Livro não encontrado');
            return res.status(404).json({ 
                success: false, 
                message: 'Livro não encontrado' 
            });
        }
        
        const livro = livros[0];
        console.log('Livro encontrado:', livro);
        
        // === 3. VERIFICAR PERMISSÕES ===
        console.log('3. Verificando permissões...');
        
        // Converter TUDO para string para comparação segura
        const userId = String(req.user.id);
        const comentarioUserId = String(comentario.userId);
        const livroCriadoPor = String(livro.criadoPor);
        
        const isDonoComentario = userId === comentarioUserId;
        const isDonoLivro = userId === livroCriadoPor;
        
        console.log('IDs comparados:');
        console.log('  Usuário logado:', userId, typeof userId);
        console.log('  Dono comentário:', comentarioUserId, typeof comentario.userId);
        console.log('  Dono livro:', livroCriadoPor, typeof livro.criadoPor);
        console.log('  É dono do comentário?', isDonoComentario);
        console.log('  É dono do livro?', isDonoLivro);
        
        if (!isDonoComentario && !isDonoLivro) {
            console.log('❌ Sem permissão para excluir');
            return res.status(403).json({ 
                success: false, 
                message: 'Você não tem permissão para excluir este comentário' 
            });
        }
        
        console.log('✅ Permissão CONFIRMADA');
        
        // === 4. EXCLUIR ===
        console.log('4. Iniciando exclusão...');
        
        // Usar transação para segurança
        await sequelize.query('BEGIN TRANSACTION');
        
        try {
            // 4.1 Excluir respostas primeiro
            console.log('  4.1 Excluindo respostas...');
            const respostasResult = await sequelize.query(
                'DELETE FROM comentarios WHERE comentarioPaiId = ?',
                { replacements: [req.params.id] }
            );
            console.log('    Resultado:', respostasResult[0]);
            
            // 4.2 Excluir comentário principal
            console.log('  4.2 Excluindo comentário principal...');
            const principalResult = await sequelize.query(
                'DELETE FROM comentarios WHERE id = ?',
                { replacements: [req.params.id] }
            );
            console.log('    Resultado:', principalResult[0]);
            
            // Commit
            await sequelize.query('COMMIT');
            
            console.log('✅✅✅ EXCLUSÃO CONCLUÍDA COM SUCESSO!');
            
            return res.status(200).json({ 
                success: true, 
                message: 'Comentário excluído com sucesso!' 
            });
            
        } catch (deleteError) {
            // Rollback em caso de erro
            await sequelize.query('ROLLBACK');
            throw deleteError;
        }
        
    } catch (error) {
        console.error('❌❌❌ ERRO NA EXCLUSÃO:', error);
        console.error('Mensagem:', error.message);
        console.error('Stack:', error.stack);
        
        return res.status(500).json({ 
            success: false, 
            message: 'Erro interno do servidor',
            error: error.message 
        });
    }
});


// ====================================================
// NOVAS ROTAS PARA RESPOSTAS A COMENTÁRIOS
// ====================================================
router.get('/comentarios/:comentarioId/respostas', authMiddleware, async (req, res) => {
    try {
        const comentarioId = req.params.comentarioId;

        // Busca as respostas
        const respostas = await Comentarios.findAll({
            where: { 
                comentarioPaiId: comentarioId,
                livroId: req.query.livroId // Para segurança, verifica se pertence ao livro
            },
            order: [['createdAt', 'ASC']] // Respostas mais antigas primeiro
        });

        // Para cada resposta, busca o usuário
        const respostasComUsuarios = await Promise.all(
            respostas.map(async (resposta) => {
                const usuario = findUserById(resposta.userId);
                
                // Verifica se é dono do livro
                const livro = await Livros.findByPk(resposta.livroId);
                const isDonoLivro = livro && livro.criadoPor === resposta.userId;

                return {
                    id: resposta.id,
                    texto: resposta.texto,
                    criadoEm: resposta.createdAt,
                    profundidade: resposta.profundidade,
                    usuario: {
                        id: usuario?.id || resposta.userId,
                        nome: usuario?.name || 'Usuário desconhecido',
                        isDonoLivro: isDonoLivro || resposta.isDonoLivro
                    }
                };
            })
        );

        res.json(respostasComUsuarios);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar respostas' });
    }
});

// POST /comentarios/:comentarioId/respostas - Responder a um comentário
router.post('/comentarios/:comentarioId/respostas', authMiddleware, async (req, res) => {
    try {
        const comentarioPaiId = req.params.comentarioId;
        const { texto, livroId } = req.body;

        if (!texto || texto.trim().length === 0) {
            return res.status(400).json({ message: 'A resposta não pode estar vazia' });
        }

        if (texto.length > 300) {
            return res.status(400).json({ message: 'Máximo 300 caracteres para respostas' });
        }

        // Verifica se o comentário pai existe
        const comentarioPai = await Comentarios.findByPk(comentarioPaiId);
        if (!comentarioPai) {
            return res.status(404).json({ message: 'Comentário não encontrado' });
        }

        // Verifica profundidade máxima
        if (comentarioPai.profundidade >= 4) {
            return res.status(400).json({ message: 'Limite de respostas aninhadas atingido' });
        }

        // Verifica se o livro existe
        const livro = await Livros.findByPk(livroId);
        if (!livro) {
            return res.status(404).json({ message: 'Livro não encontrado' });
        }

        // Verifica se é dono do livro
        const isDonoLivro = livro.criadoPor === req.user.id;

        // Cria a resposta
        const resposta = await Comentarios.create({
            livroId: livroId,
            userId: req.user.id,
            texto: texto.trim(),
            isDonoLivro,
            comentarioPaiId: comentarioPaiId,
            profundidade: comentarioPai.profundidade + 1
        });

        // Busca dados do usuário
        const usuario = findUserById(req.user.id);

        res.status(201).json({
            message: 'Resposta adicionada!',
            resposta: {
                id: resposta.id,
                texto: resposta.texto,
                criadoEm: resposta.createdAt,
                profundidade: resposta.profundidade,
                usuario: {
                    id: usuario?.id || req.user.id,
                    nome: usuario?.name || 'Usuário',
                    isDonoLivro
                }
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao adicionar resposta' });
    }
});

// DELETE /respostas/:respostaId - Remover resposta
router.delete('/respostas/:respostaId', authMiddleware, async (req, res) => {
    try {
        const resposta = await Comentarios.findByPk(req.params.respostaId);
        
        if (!resposta) {
            return res.status(404).json({ message: 'Resposta não encontrada' });
        }

        const livro = await Livros.findByPk(resposta.livroId);
        const isDonoResposta = resposta.userId === req.user.id;
        const isDonoLivro = livro && livro.criadoPor === req.user.id;

        if (!isDonoResposta && !isDonoLivro) {
            return res.status(403).json({ message: 'Sem permissão' });
        }

        await resposta.destroy();
        res.json({ message: 'Resposta excluída!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao excluir resposta' });
    }
});

module.exports = router;