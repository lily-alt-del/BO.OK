import { useState, useEffect, useRef } from 'react';
import './Livro.css';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import Footer from '../../components/Footer';
import axios from 'axios';

// Componente para um comentário individual (com respostas)
const ComentarioItem = ({ 
    comentario, 
    livroId, 
    user, 
    isOwnerLivro, 
    onExcluir, 
    darkMode,
    profundidade = 0 
}) => {
    const [mostrarResposta, setMostrarResposta] = useState(false);
    const [textoResposta, setTextoResposta] = useState('');
    const [enviandoResposta, setEnviandoResposta] = useState(false);
    const [respostas, setRespostas] = useState([]);
    const [carregandoRespostas, setCarregandoRespostas] = useState(false);
    const respostaRef = useRef(null);
    const [mostrarTodasRespostas, setMostrarTodasRespostas] = useState(false);

    // Carrega respostas quando o comentário é expandido
    useEffect(() => {
        if (mostrarResposta || mostrarTodasRespostas) {
            carregarRespostas();
        }
    }, [mostrarResposta, mostrarTodasRespostas]);

    const carregarRespostas = async () => {
        try {
            setCarregandoRespostas(true);
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            const response = await axios.get(
                `http://localhost:4000/livros/comentarios/${comentario.id}/respostas?livroId=${livroId}`,
                { headers }
            );
            
            setRespostas(response.data);
        } catch (err) {
            console.error('Erro ao carregar respostas:', err);
        } finally {
            setCarregandoRespostas(false);
        }
    };

    const adicionarResposta = async () => {
        if (!textoResposta.trim() || enviandoResposta) return;
        
        try {
            setEnviandoResposta(true);
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            const response = await axios.post(
                `http://localhost:4000/livros/comentarios/${comentario.id}/respostas`,
                { 
                    texto: textoResposta,
                    livroId: livroId
                },
                { headers }
            );
            
            // Adiciona a nova resposta à lista
            setRespostas(prev => [...prev, response.data.resposta]);
            setTextoResposta('');
            setMostrarResposta(false);
            
            // Foca novamente no textarea
            if (respostaRef.current) {
                respostaRef.current.focus();
            }
            
            alert('Resposta adicionada com sucesso!');
        } catch (err) {
            console.error('Erro ao enviar resposta:', err);
            alert(err.response?.data?.message || 'Erro ao enviar resposta.');
        } finally {
            setEnviandoResposta(false);
        }
    };

    const excluirResposta = async (respostaId) => {
        if (!window.confirm('Tem certeza que deseja excluir esta resposta?')) return;
        
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            await axios.delete(
                `http://localhost:4000/livros/respostas/${respostaId}`,
                { headers }
            );
            
            // Remove a resposta da lista
            setRespostas(prev => prev.filter(r => r.id !== respostaId));
            alert('Resposta excluída com sucesso!');
        } catch (err) {
            console.error('Erro ao excluir resposta:', err);
            alert(err.response?.data?.message || 'Erro ao excluir resposta.');
        }
    };

    const isMeuComentario = comentario.usuario.id.toString() === user?.id.toString();
    const podeExcluir = isMeuComentario || isOwnerLivro;

    // Limitar profundidade máxima
    const maxProfundidade = 3;
    if (profundidade >= maxProfundidade) {
        return null;
    }

    const margemEsquerda = profundidade * 2;

    return (
        <div className={`mb-4 ${profundidade > 0 ? 'ml-8' : ''}`}>
            {/* Comentário principal */}
            <div 
                className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-white'} shadow-md border-l-4 ${
                    comentario.usuario.isDonoLivro ? 'border-emerald-500' : 
                    isMeuComentario ? 'border-blue-500' : 'border-gray-300'
                }`}
                style={{ marginLeft: `${margemEsquerda}rem` }}
            >
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                        <div className={`flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                            <span className="font-semibold">{comentario.usuario.nome}</span>
                            {comentario.usuario.isDonoLivro && (
                                <span className="bg-emerald-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                    CRIADOR
                                </span>
                            )}
                            {isMeuComentario && !comentario.usuario.isDonoLivro && (
                                <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                    VOCÊ
                                </span>
                            )}
                        </div>
                        <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {formatarData(comentario.criadoEm)}
                        </span>
                    </div>
                    
                    {podeExcluir && (
                        <button
                            onClick={() => onExcluir(comentario.id)}
                            className={`text-sm ${darkMode ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-600'} transition-colors`}
                            title="Excluir comentário"
                        >
                            Excluir
                        </button>
                    )}
                </div>
                
                <p className={`leading-relaxed mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {comentario.texto}
                </p>
                
                {/* Botões de ação */}
                <div className="flex gap-4 mt-3 pt-3 border-t border-gray-300 border-opacity-30">
                    {user && profundidade < maxProfundidade && (
                        <button
                            onClick={() => setMostrarResposta(!mostrarResposta)}
                            className={`text-sm ${darkMode ? 'text-emerald-400 hover:text-emerald-300' : 'text-emerald-600 hover:text-emerald-700'} transition-colors`}
                        >
                            {mostrarResposta ? 'Cancelar' : 'Responder'}
                        </button>
                    )}
                    
                    {respostas.length > 0 && (
                        <button
                            onClick={() => setMostrarTodasRespostas(!mostrarTodasRespostas)}
                            className={`text-sm ${darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-700'} transition-colors`}
                        >
                            {mostrarTodasRespostas ? 'Ocultar respostas' : `Ver ${respostas.length} resposta${respostas.length !== 1 ? 's' : ''}`}
                        </button>
                    )}
                </div>
                
                {/* Formulário de resposta */}
                {mostrarResposta && user && (
                    <div className={`mt-4 p-3 rounded-lg ${darkMode ? 'bg-gray-800 bg-opacity-20' : 'bg-white'}`}>
                        <textarea
                            ref={respostaRef}
                            value={textoResposta}
                            onChange={(e) => setTextoResposta(e.target.value)}
                            placeholder="Escreva sua resposta..."
                            className={`w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none text-sm ${darkMode ? 'bg-gray-600 border-gray-200 text-white placeholder-gray-100' : 'bg-white border-gray-300 text-gray-800 placeholder-gray-500'}`}
                            rows="2"
                            maxLength="300"
                            disabled={enviandoResposta}
                        />
                        <div className="flex justify-between items-center mt-2">
                            <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                {textoResposta.length}/300 caracteres
                            </span>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setMostrarResposta(false)}
                                    className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1 rounded"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={adicionarResposta}
                                    disabled={!textoResposta.trim() || enviandoResposta}
                                    className="bg-emerald-500 text-white text-sm px-3 py-1 rounded hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                >
                                    {enviandoResposta ? (
                                        <>
                                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Enviando...
                                        </>
                                    ) : (
                                        'Enviar'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            {/* Lista de respostas */}
            {(mostrarTodasRespostas || mostrarResposta) && (
                <div className="mt-2">
                    {carregandoRespostas ? (
                        <div className="text-center py-2">
                            <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-500"></div>
                            <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Carregando respostas...</p>
                        </div>
                    ) : respostas.length > 0 ? (
                        respostas.map((resposta) => (
                            <ComentarioItem
                                key={resposta.id}
                                comentario={resposta}
                                livroId={livroId}
                                user={user}
                                isOwnerLivro={isOwnerLivro}
                                onExcluir={excluirResposta}
                                darkMode={darkMode}
                                profundidade={profundidade + 1}
                            />
                        ))
                    ) : (
                        !mostrarResposta && (
                            <p className={`text-sm italic ml-8 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                Nenhuma resposta ainda.
                            </p>
                        )
                    )}
                </div>
            )}
        </div>
    );
};

// Função para formatar data
const formatarData = (dataString) => {
    try {
        const data = new Date(dataString);
        const agora = new Date();
        const diffMs = agora - data;
        const diffMin = Math.floor(diffMs / 60000);
        const diffHora = Math.floor(diffMs / 3600000);
        const diffDias = Math.floor(diffMs / 86400000);
        
        if (diffMin < 60) {
            return `há ${diffMin} min${diffMin !== 1 ? 's' : ''}`;
        } else if (diffHora < 24) {
            return `há ${diffHora} hora${diffHora !== 1 ? 's' : ''}`;
        } else if (diffDias < 7) {
            return `há ${diffDias} dia${diffDias !== 1 ? 's' : ''}`;
        } else {
            return data.toLocaleDateString('pt-BR');
        }
    } catch {
        return dataString;
    }
};

// Componente principal Livro
export default function Livro() {
    const { darkMode } = useTheme();
    const { user } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();
    const comentarioRef = useRef(null);
    
    const [livro, setLivro] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Estados para avaliação
    const [avaliacaoUsuario, setAvaliacaoUsuario] = useState(0);
    const [avaliacaoMedia, setAvaliacaoMedia] = useState(0);
    const [totalAvaliacoes, setTotalAvaliacoes] = useState(0);
    const [hoverEstrela, setHoverEstrela] = useState(0);
    const [isOwner, setIsOwner] = useState(false);
    const [salvandoAvaliacao, setSalvandoAvaliacao] = useState(false);
    const [carregandoAvaliacoes, setCarregandoAvaliacoes] = useState(false);
    
    // Estados para comentários principais
    const [comentarios, setComentarios] = useState([]);
    const [novoComentario, setNovoComentario] = useState('');
    const [carregandoComentarios, setCarregandoComentarios] = useState(false);
    const [enviandoComentario, setEnviandoComentario] = useState(false);
    const [erroComentario, setErroComentario] = useState('');

    // Função para buscar todos os dados do livro
    useEffect(() => {
        const fetchDadosLivro = async () => {
            try {
                setLoading(true);
                setCarregandoAvaliacoes(true);
                setCarregandoComentarios(true);
                
                const token = localStorage.getItem('token');
                
                if (!token) {
                    navigate('/login');
                    return;
                }

                const headers = { Authorization: `Bearer ${token}` };

                // 1. Busca os dados do livro
                const livroResponse = await axios.get(
                    `http://localhost:4000/livros/${id}`,
                    { headers }
                );
                
                const livroData = livroResponse.data;
                setLivro(livroData);
                
                // 2. Verifica se o usuário é o dono do livro
                if (user && livroData.criadoPor && livroData.criadoPor.toString() === user.id.toString()) {
                    setIsOwner(true);
                } else {
                    setIsOwner(false);
                }

                // 3. Busca a avaliação do usuário atual
                try {
                    const avaliacaoResponse = await axios.get(
                        `http://localhost:4000/livros/${id}/avaliacao`,
                        { headers }
                    );
                    setAvaliacaoUsuario(avaliacaoResponse.data.avaliacao || 0);
                } catch (avaliacaoError) {
                    setAvaliacaoUsuario(0);
                }

                // 4. Busca a média das avaliações
                try {
                    const mediaResponse = await axios.get(
                        `http://localhost:4000/livros/${id}/media-avaliacoes`,
                        { headers }
                    );
                    setAvaliacaoMedia(mediaResponse.data.media || 0);
                    setTotalAvaliacoes(mediaResponse.data.totalAvaliacoes || 0);
                } catch (mediaError) {
                    setAvaliacaoMedia(0);
                    setTotalAvaliacoes(0);
                }

                // 5. Busca os comentários principais
                try {
                    const comentariosResponse = await axios.get(
                        `http://localhost:4000/livros/${id}/comentarios`,
                        { headers }
                    );
                    // Filtra apenas comentários principais
                    const comentariosPrincipais = comentariosResponse.data.filter(c => !c.comentarioPaiId);
                    setComentarios(comentariosPrincipais);
                } catch (comentariosError) {
                    setComentarios([]);
                }
                
                setError(null);
            } catch (err) {
                console.error('Erro ao buscar dados do livro:', err);
                setError(err.response?.data?.message || 'Erro ao carregar detalhes do livro. Tente novamente.');
            } finally {
                setLoading(false);
                setCarregandoAvaliacoes(false);
                setCarregandoComentarios(false);
            }
        };

        if (id && user) {
            fetchDadosLivro();
        } else if (id && !user) {
            navigate('/login');
        }
    }, [id, navigate, user]);

    // Função para salvar avaliação
    const salvarAvaliacao = async (estrelas) => {
        if (salvandoAvaliacao) return;
        
        try {
            setSalvandoAvaliacao(true);
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            const response = await axios.post(
                `http://localhost:4000/livros/${id}/avaliacao`,
                { estrelas },
                { headers }
            );
            
            setAvaliacaoUsuario(estrelas);
            
            try {
                const mediaResponse = await axios.get(
                    `http://localhost:4000/livros/${id}/media-avaliacoes`,
                    { headers }
                );
                setAvaliacaoMedia(mediaResponse.data.media || 0);
                setTotalAvaliacoes(mediaResponse.data.totalAvaliacoes || 0);
            } catch (mediaError) {
                console.log('Erro ao atualizar média');
            }
            
            alert(response.data.message || 'Avaliação salva com sucesso!');
        } catch (err) {
            console.error('Erro ao salvar avaliação:', err);
            alert(err.response?.data?.message || 'Erro ao salvar avaliação.');
        } finally {
            setSalvandoAvaliacao(false);
        }
    };

    // Função para adicionar comentário principal
    const adicionarComentario = async () => {
        if (!novoComentario.trim() || enviandoComentario) return;
        
        try {
            setEnviandoComentario(true);
            setErroComentario('');
            
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            const response = await axios.post(
                `http://localhost:4000/livros/${id}/comentarios`,
                { texto: novoComentario },
                { headers }
            );
            
            // Adiciona o novo comentário no início da lista
            setComentarios(prev => [response.data.comentario, ...prev]);
            setNovoComentario('');
            
            if (comentarioRef.current) {
                comentarioRef.current.focus();
            }
            
            alert('Comentário adicionado com sucesso!');
        } catch (err) {
            console.error('Erro ao enviar comentário:', err);
            setErroComentario(err.response?.data?.message || 'Erro ao enviar comentário.');
        } finally {
            setEnviandoComentario(false);
        }
    };

    // Função para excluir comentário principal
    const excluirComentario = async (comentarioId) => {
        if (!window.confirm('Tem certeza que deseja excluir este comentário?')) return;
        
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            await axios.delete(
                `http://localhost:4000/livros/comentarios/${comentarioId}`,
                { headers }
            );
            
            setComentarios(prev => prev.filter(c => c.id !== comentarioId));
            alert('Comentário excluído com sucesso!');
        } catch (err) {
            console.error('Erro ao excluir comentário:', err);
            alert(err.response?.data?.message || 'Erro ao excluir comentário.');
        }
    };

    // Função para renderizar estrelas
    const renderEstrelas = (numeroEstrelas, interativo = false, tamanho = 'text-3xl') => {
        const podeAvaliar = !!user;
        
        return (
            <div className={`flex ${tamanho} ${interativo && podeAvaliar ? 'cursor-pointer' : 'cursor-default'}`}>
                {[1, 2, 3, 4, 5].map((estrela) => (
                    <button
                        key={estrela}
                        type="button"
                        disabled={!(interativo && podeAvaliar) || salvandoAvaliacao}
                        className={`transition-colors duration-200 p-1 ${
                            estrela <= (interativo ? hoverEstrela || avaliacaoUsuario : numeroEstrelas)
                                ? 'text-yellow-400'
                                : 'text-gray-300'
                        } ${interativo && podeAvaliar && !salvandoAvaliacao ? 'hover:text-yellow-300 hover:scale-110' : ''}
                        ${salvandoAvaliacao ? 'opacity-50 cursor-wait' : ''}
                        ${!podeAvaliar ? 'cursor-default' : ''}`}
                        onClick={() => interativo && podeAvaliar && salvarAvaliacao(estrela)}
                        onMouseEnter={() => interativo && podeAvaliar && setHoverEstrela(estrela)}
                        onMouseLeave={() => interativo && podeAvaliar && setHoverEstrela(0)}
                        title={interativo && podeAvaliar ? 
                            `Dar ${estrela} estrela${estrela > 1 ? 's' : ''}` : 
                            'Faça login para avaliar'}
                    >
                        {estrela <= (interativo ? hoverEstrela || avaliacaoUsuario : numeroEstrelas) ? '★' : '☆'}
                    </button>
                ))}
            </div>
        );
    };

    // Função de logout
    const logout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    // Renderização de loading
    if (loading) {
        return (
            <div className={`min-h-screen flex justify-center items-center ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
                    <p className={`mt-4 ${darkMode ? 'text-white' : 'text-gray-700'}`}>Carregando livro...</p>
                </div>
            </div>
        );
    }

    if (error || !livro) {
        return (
            <div className={`min-h-screen flex justify-center items-center ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
                <div className="text-center max-w-md">
                    <p className="text-red-500 text-lg mb-4">{error || 'Livro não encontrado'}</p>
                    <button 
                        onClick={() => navigate(-1)}
                        className="bg-emerald-500 text-white px-6 py-2 rounded hover:bg-emerald-600 transition-colors"
                    >
                        Voltar
                    </button>
                </div>
            </div>
        );
    }

    const imageUrl = livro.imagem_url 
        ? `http://localhost:4000${livro.imagem_url}`
        : '../../assets/livro1.png';

    return (
        <div className={`min-h-screen ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
            <header className={`pl-50 pr-50 bg-emerald-500 p-6 justify-between items-center gap-20 flex ${darkMode ? 'dark-mode bg-gray-700 border-b border-emerald-500' : ''}`}>
                <Link to="/">
                    <img src={darkMode ? logodark : logo} alt="logo" className="w-20" />
                </Link>
                <div className="flex items-center gap-4">
                    <Link to="/perfil">
                        <button className={`flex items-center gap-2 rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300 hover:bg-gray-600' : 'text-white hover:bg-emerald-600'} transition-colors`}>
                            Meu Perfil
                        </button>
                    </Link>
                    <button 
                        onClick={logout} 
                        className={`flex items-center gap-2 rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300 border-emerald-300 border hover:bg-gray-600' : 'bg-white text-emerald-500 hover:bg-gray-100'} transition-colors`}
                        title="Sair da conta"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                            <polyline points="16 17 21 12 16 7"/>
                            <line x1="21" x2="9" y1="12" y2="12"/>
                        </svg>
                        Sair
                    </button>
                </div>
            </header>
            
            <div className={`py-10 px-4 lg:px-0 ${darkMode ? 'bg-gray-700' : 'bg-emerald-500'}`}>
                <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-10">
                    
                    {/* Imagem do livro */}
                    <div className="lg:w-1/3 flex justify-center">
                        <div className="relative">
                            <img 
                                src={imageUrl} 
                                alt={livro.titulo} 
                                className={`max-w-xs lg:w-full h-auto border-2 rounded-md shadow-lg ${darkMode ? 'border-emerald-500' : 'border-emerald-100'}`}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = '../../assets/livro1.png';
                                }}
                            />
                            {isOwner && (
                                <div className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                    MEU LIVRO
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Detalhes do livro */}
                    <div className={`lg:w-2/3 ${darkMode ? 'text-emerald-300' : 'text-white'}`}>
                        <h1 className='text-2xl lg:text-3xl font-bold'>{livro.titulo}</h1>
                        <p className='text-lg lg:text-xl opacity-80 mt-2'>{livro.autor}</p>
                        
                        {/* Sistema de avaliação */}
                        <div className="mt-6">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
                                <span className="text-lg font-semibold">Avaliação média:</span>
                                <div className="flex items-center gap-4">
                                    {carregandoAvaliacoes ? (
                                        <div className="flex text-2xl">
                                            <span className="animate-pulse">☆</span>
                                            <span className="animate-pulse delay-100">☆</span>
                                            <span className="animate-pulse delay-200">☆</span>
                                            <span className="animate-pulse delay-300">☆</span>
                                            <span className="animate-pulse delay-400">☆</span>
                                        </div>
                                    ) : (
                                        renderEstrelas(avaliacaoMedia, false, 'text-2xl')
                                    )}
                                    <div className="flex flex-col">
                                        <span className="text-sm font-semibold">
                                            {carregandoAvaliacoes ? '...' : avaliacaoMedia.toFixed(1)}/5
                                        </span>
                                        <span className="text-xs opacity-80">
                                            {carregandoAvaliacoes ? 'carregando...' : 
                                             `(${totalAvaliacoes} ${totalAvaliacoes === 1 ? 'avaliação' : 'avaliações'})`}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            
                            {/* SEÇÃO DE AVALIAÇÃO DO USUÁRIO */}
                            {user ? (
                                <div className="mt-4 p-4 rounded-lg bg-emerald-800 bg-opacity-20 border border-emerald-700">
                                    <p className="font-semibold mb-2">Sua avaliação:</p>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                        {renderEstrelas(avaliacaoUsuario, true, 'text-3xl')}
                                        <div className="flex flex-col">
                                            <span className="text-sm">
                                                {avaliacaoUsuario > 0 
                                                    ? `Você deu ${avaliacaoUsuario} estrela${avaliacaoUsuario > 1 ? 's' : ''}`
                                                    : 'Clique nas estrelas para avaliar'}
                                            </span>
                                            {salvandoAvaliacao && (
                                                <span className="text-sm text-yellow-300 mt-1">Salvando...</span>
                                            )}
                                        </div>
                                    </div>
                                    <p className="text-xs mt-2 opacity-80">
                                        {isOwner ? 'Você é o dono deste livro.' : 'Sua avaliação ajuda outros leitores!'}
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-4 p-4 rounded-lg bg-gray-800 bg-opacity-20 border border-gray-700">
                                    <p className="font-semibold mb-2">Faça login para avaliar</p>
                                    <p className="text-sm opacity-80">
                                        Entre na sua conta para dar sua opinião sobre este livro.
                                    </p>
                                    <button 
                                        onClick={() => navigate('/login')}
                                        className="mt-2 bg-emerald-500 text-white px-4 py-2 rounded text-sm hover:bg-emerald-600 transition-colors"
                                    >
                                        Fazer Login
                                    </button>
                                </div>
                            )}
                        </div>
                        
                        {/* Descrição */}
                        <div className="mt-6">
                            <h2 className="text-xl font-semibold mb-2">Descrição</h2>
                            <p className='text-lg leading-relaxed'>
                                {livro.descricao_livro || 'Este livro ainda não possui uma descrição.'}
                            </p>
                        </div>
                        
                        {/* Informações do livro */}
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mt-6'>
                            <div>
                                <h2 className="text-xl font-semibold mb-4">Informações do Livro</h2>
                                <div className="space-y-3">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                        <span className="font-bold min-w-40">País de origem:</span>
                                        <span className="font-normal">{livro.Pais || 'Não informado'}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                        <span className="font-bold min-w-40">Língua original:</span>
                                        <span className="font-normal">{livro.lingua_matris || 'Não informada'}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                        <span className="font-bold min-w-40">Ano de publicação:</span>
                                        <span className="font-normal">{livro.ano_lancamento || 'Não informado'}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                        <span className="font-bold min-w-40">Duração da leitura:</span>
                                        <span className="font-normal">{livro.duracao_leitura || 'Não informada'}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                        <span className="font-bold min-w-40">Editora:</span>
                                        <span className="font-normal">{livro.editora || 'Não informada'}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                        <span className="font-bold min-w-40">Número de páginas:</span>
                                        <span className="font-normal">{livro.paginas || 'Não informado'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Botões de ação */}
                        <div className="mt-8 pt-6 border-t border-emerald-300 flex flex-col sm:flex-row gap-4">
                            <button 
                                onClick={() => navigate(-1)}
                                className="bg-emerald-600 text-white px-6 py-3 rounded hover:bg-emerald-700 transition-colors font-semibold flex-1 text-center"
                            >
                                ← Voltar
                            </button>
                            
                            {isOwner && (
                                <>
                                    <button 
                                        onClick={() => navigate(`/livros/editar/${id}`)}
                                        className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition-colors font-semibold flex-1 text-center"
                                    >
                                        ✏️ Editar Livro
                                    </button>
                                    
                                    <button 
                                        onClick={() => navigate('/perfil')}
                                        className="bg-gray-600 text-white px-6 py-3 rounded hover:bg-gray-700 transition-colors font-semibold flex-1 text-center"
                                    >
                                        Ver no meu perfil
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* SEÇÃO DE COMENTÁRIOS */}
            <div className={`py-10 px-4 lg:px-0 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                <div className="max-w-4xl mx-auto">
                    <h2 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                        Comentários ({comentarios.length})
                    </h2>
                    
                    {/* Formulário para novo comentário */}
                    <div className={`mb-8 p-6 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-white'} shadow-md`}>
                        <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-emerald-300' : 'text-emerald-600'}`}>
                            Deixe seu comentário
                        </h3>
                        <div className="space-y-4">
                            <textarea
                                ref={comentarioRef}
                                value={novoComentario}
                                onChange={(e) => setNovoComentario(e.target.value)}
                                placeholder="Escreva seu comentário sobre este livro..."
                                className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none ${darkMode ? 'bg-gray-600 border-gray-500 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-800 placeholder-gray-500'}`}
                                rows="3"
                                maxLength="500"
                                disabled={enviandoComentario}
                            />
                            <div className="flex justify-between items-center">
                                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {novoComentario.length}/500 caracteres
                                </span>
                                <button
                                    onClick={adicionarComentario}
                                    disabled={!novoComentario.trim() || enviandoComentario}
                                    className="bg-emerald-500 text-white px-6  py-2 rounded-lg font-semibold hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {enviandoComentario ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Enviando...
                                        </>
                                    ) : (
                                        'Enviar Comentário'
                                    )}
                                </button>
                            </div>
                            {erroComentario && (
                                <p className="text-red-500 text-sm mt-2">{erroComentario}</p>
                            )}
                        </div>
                    </div>
                    
                    {/* Lista de comentários */}
                    <div className="space-y-6">
                        {carregandoComentarios ? (
                            <div className="text-center py-10">
                                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
                                <p className={`mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Carregando comentários...</p>
                            </div>
                        ) : comentarios.length === 0 ? (
                            <div className={`text-center py-10 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
                                <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                    Nenhum comentário ainda. Seja o primeiro a comentar!
                                </p>
                            </div>
                        ) : (
                            comentarios.map((comentario) => (
                                <ComentarioItem
                                    key={comentario.id}
                                    comentario={comentario}
                                    livroId={id}
                                    user={user}
                                    isOwnerLivro={isOwner}
                                    onExcluir={excluirComentario}
                                    darkMode={darkMode}
                                />
                            ))
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
