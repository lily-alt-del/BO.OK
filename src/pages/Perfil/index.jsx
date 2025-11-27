import React, { useState, useEffect } from 'react';
import './Perfil.css';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import Footer from '../../components/Footer';

// =============================================
//  COMPONENTE DAS ABAS (COM LÓGICA DE DELEÇÃO)
// =============================================
const TabContent = ({ type, darkMode }) => {
    const [livros, setLivros] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Função para buscar os livros (continua a mesma)
    useEffect(() => {
        if (type !== "Livros Adicionados") {
            setLivros([]);
            return;
        }

        const fetchLivros = async () => {
            setLoading(true);
            setError(null);
            try {
                const token = localStorage.getItem('token'); 
                if (!token) {
                    throw new Error("Você não está logado. Por favor, faça o login novamente.");
                }

                const response = await fetch("http://localhost:4000/livros/meus-livros", {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                } );

                if (!response.ok) {
                    throw new Error("Falha ao carregar os livros. Verifique o console do servidor.");
                }

                const data = await response.json();
                setLivros(data);
            } catch (error) {
                console.error("Erro ao carregar livros:", error);
                setError(error.message);
            }
            setLoading(false);
        };

        fetchLivros();
    }, [type]);

    // NOVA FUNÇÃO PARA DELETAR UM LIVRO
    const handleDelete = async (livroId) => {
        // 1. Confirmação para evitar deleções acidentais
        if (!window.confirm("Tem certeza de que deseja deletar este livro? Esta ação não pode ser desfeita.")) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error("Sua sessão expirou. Faça o login novamente.");
            }

            // 2. Chama a nova rota DELETE da API
            const response = await fetch(`http://localhost:4000/livros/${livroId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            } );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Falha ao deletar o livro.");
            }

            // 3. SUCESSO! Remove o livro da lista na tela (atualização da UI)
            setLivros(livrosAtuais => livrosAtuais.filter(livro => livro.id !== livroId));
            // Opcional: Mostrar uma notificação de sucesso
            // alert("Livro deletado com sucesso!");

        } catch (err) {
            setError(err.message); // Mostra o erro na tela
            console.error("Erro ao deletar o livro:", err);
        }
    };

    // Renderização para as abas 'Reviews' e 'Comentários'
    if (type === "Reviews" || type === "Comentários") {
        return (
            <div className="pt-8 text-center">
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                    Você ainda não tem {type.toLowerCase()} adicionados...
                </p>
            </div>
        );
    }

    // Renderização para a aba "Livros Adicionados"
    if (type === "Livros Adicionados") {
        if (loading) {
            return <p className="pt-8 text-center">Carregando seus livros...</p>;
        }

        if (error) {
            return <p className="pt-8 text-center text-red-500">Erro: {error}</p>;
        }

        return (
            <div className="pt-8">
                {livros.length === 0 ? (
                    <div className="text-center">
                        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Você ainda não adicionou nenhum livro...</p>
                        <Link to="/livros/add">
                            <button className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded hover:bg-emerald-600 transition duration-200">
                                Adicionar primeiro livro
                            </button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {livros.map((livro) => {
                            const imageUrlCompleta = livro.imagem_url ? `http://localhost:4000${livro.imagem_url}` : null;
                            return (
                                <div 
                                    key={livro.id} 
                                    className={`group relative flex flex-col rounded-lg overflow-hidden shadow-lg transition-transform hover:scale-105 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
                                >
                                    {/* BOTÃO DE DELETAR */}
                                    <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <button 
                                            onClick={( ) => handleDelete(livro.id)}
                                            className="p-1.5 bg-red-600/80 text-white rounded-full hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-red-500"
                                            title="Deletar livro"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </div>

                                    {/* Imagem */}
                                    {imageUrlCompleta ? (
                                        <img src={imageUrlCompleta} alt={`Capa de ${livro.titulo}`} className="w-full h-64 object-cover" />
                                     ) : (
                                        <div className={`w-full h-64 flex items-center justify-center ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`}>
                                            <span className={`opacity-60 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Sem imagem</span>
                                        </div>
                                    )}
                                    {/* Conteúdo */}
                                    <div className="p-4 flex flex-col flex-grow">
                                        <h2 className={`text-xl font-bold truncate ${darkMode ? 'text-white' : 'text-gray-900'}`} title={livro.titulo}>{livro.titulo}</h2>
                                        <p className={`text-sm font-semibold opacity-80 mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>por {livro.autor}</p>
                                        <p className={`text-sm opacity-90 flex-grow ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                                            {livro.descricao_livro ? `${livro.descricao_livro.substring(0, 80)}...` : 'Sem descrição.'}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    }

    return <p>Selecione uma aba para visualizar o conteúdo.</p>;
};


// =============================================
//  PÁGINA COMPLETA DO PERFIL (Componente Principal)
// =============================================
export default function Perfil() {
    const { darkMode } = useTheme();
    const { logout, user } = useAuth();
    const [activeTab, setActiveTab] = useState('Livros Adicionados'); // Inicia na aba de livros

    const handleTabClick = (tabName) => {
        setActiveTab(tabName);
    };

    const getTabClasses = (tabName) => {
        const base = `cursor-pointer transition-all duration-300 ease-in-out pb-2 border-b-4`;
        const active = `font-bold border-emerald-500 text-emerald-500`;
        const inactive = `font-semibold border-transparent ${
            darkMode ? 'text-gray-400 hover:border-gray-500' : 'text-gray-400 hover:border-gray-500'
        }`;
        return `${base} ${activeTab === tabName ? active : inactive}`;
    };

    return (
        <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-800'}`}>
            <header className={`pl-50 pr-50 p-6 justify-between items-center gap-20 flex ${darkMode ? 'bg-gray-800 border-b border-gray-700' : 'bg-emerald-500 border-b border-white'}`}>
                <Link to="/">
                    <img src={darkMode ? logodark : logo} alt="logo" className="w-20" />
                </Link>
                <button 
                    onClick={logout}
                    className={`flex items-center gap-2 rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300 border-emerald-300 border' : 'bg-white text-emerald-500'}`}
                    title="Sair da conta"
                >
                    Sair
                </button>
            </header>

            <section className={`border-t-2 border-b-2 ${darkMode ? 'capadark border-t-emerald-500 border-b-emerald-500' : 'capa border-t-white border-b-white'}`}></section>

            <div className={`flex justify-between ${darkMode ? 'bg-gray-800' : 'bg-emerald-500'}`}>
                <div className={`ml-20 round border-2 mbls ${darkMode ? 'fotoperfil-dark border-emerald-500' : 'fotoperfil border-white'}`}></div>
                <div>
                <Link to="/perfil/editar">
                <button className={`mt-5 mr-20 px-4 py-2 rounded font-semibold border-2 ${darkMode ? 'bg-emerald-500 text-white' : 'bg-emerald-500 text-white border-white'}`}>
                        Editar Perfil
                     </button>
                </Link>
                </div>
            </div>

            <div className={`flex justify-between ${darkMode ? 'bg-gray-800 border-b-2 border-b-gray-700' : 'bg-emerald-500'}`}>
                <div>
                    <h1 className={`text-3xl font-bold mt-5 ml-20 ${darkMode ? 'text-emerald-500' : 'text-white'}`}>
                        {user?.name || "Usuário"}
                    </h1>
                    <p className={`mt-5 mb-5 ml-20 ${darkMode ? 'text-emerald-700' : 'text-emerald-100'}`}>
                        APFs // Ingressou em 2025
                    </p>
                </div>
                <div>
                    <p className={`mr-20 mt-5 p-5 rounded-xl ${darkMode ? 'bg-gray-800 text-emerald-700' : 'bg-emerald-400 text-emerald-100'}`}>
                        Bio do usuário...
                    </p>
                </div>
            </div>

            <div>
                <div className={`flex justify-around text-2xl font-semibold pt-10 ${darkMode ? 'text-emerald-500' : 'text-gray-400'}`}>
                    <h1 className={getTabClasses('Reviews')} onClick={() => handleTabClick('Reviews')}>Reviews</h1>
                    <h1 className={getTabClasses('Comentários')} onClick={() => handleTabClick('Comentários')}>Comentários</h1>
                    <h1 className={getTabClasses('Livros Adicionados')} onClick={() => handleTabClick('Livros Adicionados')}>Livros Adicionados</h1>
                </div>

                <hr className={`ml-20 mr-20 ${darkMode ? 'border-gray-700' : 'border-gray-300'}`} />

                <div className="px-20 pb-10">
                    <TabContent type={activeTab} darkMode={darkMode} />
                </div>
            </div>

            <Footer />
        </div>
    );
}
