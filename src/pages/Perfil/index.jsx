// src/pages/Perfil/index.jsx (Versão Final com Re-renderização Forçada)

import React, { useState, useEffect } from 'react';
import './Perfil.css';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import Footer from '../../components/Footer';

// O componente TabContent continua o mesmo, pois já está correto.
const TabContent = ({ type, darkMode }) => {
    // ... (cole aqui o seu código completo e correto do TabContent)
    const [livros, setLivros] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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
                if (!token) throw new Error("Você não está logado.");
                const response = await fetch("http://localhost:4000/livros/meus-livros", {
                    headers: { "Authorization": `Bearer ${token}` }
                } );
                if (!response.ok) throw new Error("Falha ao carregar os livros.");
                const data = await response.json();
                setLivros(data);
            } catch (error) {
                setError(error.message);
            }
            setLoading(false);
        };
        fetchLivros();
    }, [type]);

    const handleDelete = async (livroId) => {
        if (!window.confirm("Tem certeza?")) return;
        try {
            const token = localStorage.getItem('token');
            if (!token) throw new Error("Sessão expirou.");
            const response = await fetch(`http://localhost:4000/livros/${livroId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            } );
            if (!response.ok) throw new Error("Falha ao deletar.");
            setLivros(livrosAtuais => livrosAtuais.filter(livro => livro.id !== livroId));
        } catch (err) {
            setError(err.message);
        }
    };

    if (type === "Reviews" || type === "Comentários") {
        return <div className="pt-8 text-center"><p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Você ainda não tem {type.toLowerCase()} adicionados...</p></div>;
    }

    if (type === "Livros Adicionados") {
        if (loading) return <p className="pt-8 text-center">Carregando...</p>;
        if (error) return <p className="pt-8 text-center text-red-500">Erro: {error}</p>;
        return (
            <div className="pt-8">
                {livros.length === 0 ? (
                    <div className="text-center">
                        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Nenhum livro adicionado...</p>
                        <Link to="/livros/add"><button className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded hover:bg-emerald-600">Adicionar livro</button></Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {livros.map((livro) => {
                            const imageUrlCompleta = livro.imagem_url ? `http://localhost:4000${livro.imagem_url}` : null;
                            return (
                                <div key={livro.id} className={`group relative ...`}>
                                    {/* ... (seu JSX do card de livro ) ... */}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    }
    return <p>Selecione uma aba.</p>;
};


// =============================================
//  PÁGINA COMPLETA DO PERFIL (COM A CORREÇÃO FINAL)
// =============================================
export default function Perfil() {
    const { darkMode } = useTheme();
    const { logout, user } = useAuth();
    const [activeTab, setActiveTab] = useState('Livros Adicionados');

    // ===========================================================
    //      A CORREÇÃO FINAL ESTÁ AQUI
    // ===========================================================
    // 1. Criamos um estado "dummy" que serve apenas para forçar a re-renderização.
    const [renderKey, setRenderKey] = useState(0);

    // 2. Usamos um useEffect para "ouvir" as mudanças no objeto 'user' do contexto.
    useEffect(() => {
        // 3. Toda vez que o 'user' mudar, nós atualizamos nosso estado dummy.
        // Isso dispara um "choque" no componente, forçando-o a re-renderizar.
        console.log("PERFIL: Detectei uma mudança no usuário do contexto. Forçando re-renderização.");
        setRenderKey(prevKey => prevKey + 1);
    }, [user]); // A dependência é o objeto 'user'.
    // ===========================================================


    const handleTabClick = (tabName) => setActiveTab(tabName);

    const getTabClasses = (tabName) => {
        const base = `cursor-pointer transition-all duration-300 ease-in-out pb-2 border-b-4`;
        const active = `font-bold border-emerald-500 text-emerald-500`;
        const inactive = `font-semibold border-transparent ${darkMode ? 'text-gray-400 hover:border-gray-500' : 'text-gray-400 hover:border-gray-500'}`;
        return `${base} ${activeTab === tabName ? active : inactive}`;
    };

    const avatarUrl = user?.avatarUrl ? `http://localhost:4000${user.avatarUrl}` : null;
    const coverUrl = user?.coverUrl ? `http://localhost:4000${user.coverUrl}` : null;

    return (
        <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-800'}`} key={renderKey}> {/* Opcional: usar a key aqui também */}
            <header className={`pl-50 pr-50 p-6 justify-between items-center gap-20 flex ${darkMode ? 'bg-gray-800 border-b border-gray-700' : 'bg-emerald-500 border-b border-white'}`}>
                <Link to="/"><img src={darkMode ? logodark : logo} alt="logo" className="w-20" /></Link>
                <button onClick={logout} className={`flex items-center gap-2 rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300 border-emerald-300 border' : 'bg-white text-emerald-500'}`} title="Sair da conta">Sair</button>
            </header>

            <section 
                className={`h-48 bg-cover bg-center border-t-2 border-b-2 ${!coverUrl && (darkMode ? 'capadark' : 'capa'  )}`} 
                style={{ backgroundImage: coverUrl ? `url(${coverUrl})` : 'none' }}
            ></section>

            <div className={`flex justify-between ${darkMode ? 'bg-gray-800' : 'bg-emerald-500'}`}>
                <div 
                    className={`ml-20 -mt-16 w-32 h-32 rounded-full border-4 bg-cover bg-center ${darkMode ? 'border-emerald-500 bg-gray-700' : 'border-white bg-emerald-300'}`}
                    style={{ backgroundImage: avatarUrl ? `url(${avatarUrl})` : 'none' }}
                ></div>
                <div>
                    <Link to="/perfil/editar">
                        <button className={`mt-5 mr-20 px-4 py-2 rounded font-semibold border-2 ${darkMode ? 'bg-emerald-500 text-white' : 'bg-emerald-500 text-white border-white'}`}>Editar Perfil</button>
                    </Link>
                </div>
            </div>

            <div className={`flex justify-between ${darkMode ? 'bg-gray-800 border-b-2 border-b-gray-700' : 'bg-emerald-500'}`}>
                <div>
                    <h1 className={`text-3xl font-bold mt-5 ml-20 ${darkMode ? 'text-emerald-500' : 'text-white'}`}>
                        {user?.name || "Nome do Usuário"}
                    </h1>
                    <p className={`mt-5 mb-5 ml-20 ${darkMode ? 'text-emerald-700' : 'text-emerald-100'}`}>
                        {user?.apfs || "APFs"} // Ingressou em 2025
                    </p>
                </div>
                <div>
                    <p className={`mr-20 mt-5 p-5 rounded-xl ${darkMode ? 'bg-gray-800 text-emerald-700' : 'bg-emerald-400 text-emerald-100'}`}>
                        {user?.bio || "Bio do usuário..."}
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
