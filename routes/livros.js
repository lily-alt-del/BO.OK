const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

const Livros = require('../models/livros');
const authMiddleware = require('../middleware/auth');

const storage = multer.diskStorage({
    // =================================================================
    //      A CORREÇÃO ESTÁ AQUI
    // =================================================================
    destination: function (req, file, cb) {
      // Usamos path.join com __dirname para criar um caminho absoluto e infalível.
      // __dirname se refere à pasta atual ('routes').
      // '..' volta um nível (para a raiz do projeto 'BO.OK').
      // 'public' entra na pasta public.
      // 'uploads' entra na pasta uploads.
      // O resultado final será o caminho absoluto: C:\Users\...\BO.OK\public\uploads
      const uploadPath = path.join(__dirname, '..', 'public', 'uploads');
      cb(null, uploadPath);
    },
    // =================================================================
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, 'livro-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// ... (O resto do seu arquivo continua exatamente igual)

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

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id; // ID do usuário logado
        const livroId = req.params.id; // ID do livro que vem da URL (ex: /livros/123)

        // 1. Encontra o livro que será deletado
        const livro = await Livros.findByPk(livroId);

        // 2. Verifica se o livro existe
        if (!livro) {
            return res.status(404).json({ message: "Livro não encontrado." });
        }

        // 3. VERIFICAÇÃO DE SEGURANÇA: Garante que o usuário só pode deletar seus próprios livros.
        // Compara o ID do dono do livro (livro.criadoPor) com o ID do usuário logado (userId).
        if (livro.criadoPor !== userId) {
            // Se os IDs forem diferentes, o usuário está tentando deletar o livro de outra pessoa.
            return res.status(403).json({ message: "Acesso negado. Você não tem permissão para deletar este livro." });
        }

        // 4. Se tudo estiver certo, deleta o livro do banco de dados
        await livro.destroy();

        // 5. Retorna uma mensagem de sucesso
        return res.status(200).json({ message: "Livro deletado com sucesso!" });

    } catch (error) {
        console.error("Erro ao deletar o livro:", error);
        return res.status(500).json({ message: "Erro interno ao deletar o livro." });
    }
});


module.exports = router;
