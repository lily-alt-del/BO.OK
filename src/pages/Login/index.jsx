// src/pages/Perfil/index.jsx

import React, { useState, useEffect } from 'react';
import '../Login/Login.css';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import Footer from '../../components/Footer';

// ===========================================================
// COMPONENTE DAS ABAS
// ===========================================================
const TabContent = ({ type, darkMode }) => {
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
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (!response.ok) throw new Error("Falha ao carregar livros.");

                const data = await response.json();
                setLivros(data);

            } catch (err) {
                setError(err.message);
            }

            setLoading(false);
        };

        fetchLivros();
    }, [type]);

    if (type === "Reviews" || type === "Comentários") {
        return (
            <div className="pt-8 text-center">
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                    Você ainda não tem {type.toLowerCase()}...
                </p>
            </div>
        );
    }

    if (type === "Livros Adicionados") {
        if (loading) return <p className="pt-8 text-center">Carregando...</p>;
        if (error) return <p className="pt-8 text-center text-red-500">{error}</p>;

        return (
            <div className="pt-8">
                {livros.length === 0 ? (
                    <div className="text-center">
                        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                            Nenhum livro adicionado...
                        </p>
                        <Link to="/livros/add">
                            <button className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded">
                                Adicionar livro
                            </button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {livros.map((livro) => {
                            const imageUrl = livro.imagem_url
                                ? `http://localhost:4000${livro.imagem_url}`
                                : null;

                            return (
                                <div key={livro.id} className="bg-gray-200 dark:bg-gray-700 p-3 rounded-lg shadow">
                                    {imageUrl && (
                                        <img
                                            src={imageUrl}
                                            alt={livro.nome}
                                            className="w-full h-48 object-cover rounded"
                                        />
                                    )}
                                    <h2 className="text-lg font-semibold mt-2">
                                        {livro.nome}
                                    </h2>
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


// ===========================================================
// PÁGINA DO PERFIL COMPLETA
// ===========================================================
export default function Perfil() {
    const { darkMode } = useTheme();
    const { logout, user } = useAuth(); // user vindo do contexto
    const [activeTab, setActiveTab] = useState("Livros Adicionados");

    // RELOAD quando editar o perfil:
    const [renderKey, setRenderKey] = useState(0);

    useEffect(() => {
        // sempre que o user mudar (depois de editar), recarrega a página
        setRenderKey(prev => prev + 1);
    }, [user]);

    const getTabClasses = (tab) => {
        const base = `cursor-pointer pb-2 border-b-4 transition`;
        const active = `font-bold border-emerald-500 text-emerald-500`;
        const inactive = `font-semibold border-transparent ${darkMode ? "text-gray-400 hover:border-gray-500" : "text-gray-700 hover:border-gray-400"}`;

        return `${base} ${activeTab === tab ? active : inactive}`;
    };

    const avatarUrl = user?.avatarUrl ? `http://localhost:4000${user.avatarUrl}` : null;
    const coverUrl = user?.coverUrl ? `http://localhost:4000${user.coverUrl}` : null;

    return (
        <div className={`min-h-screen ${darkMode ? "bg-gray-900" : "bg-gray-800"}`} key={renderKey}>

            {/* Header */}
            <header className={`p-6 flex justify-between items-center ${darkMode ? "bg-gray-800 border-b border-gray-700" : "bg-emerald-500"}`}>
                <Link to="/">
                    <img src={darkMode ? logodark : logo} alt="logo" className="w-20" />
                </Link>

                <button onClick={logout} className={`px-4 py-2 rounded ${darkMode ? "text-emerald-300 border border-emerald-300" : "bg-white text-emerald-500"}`}>
                    Sair
                </button>
            </header>

            {/* Capa */}
            <section
                className={`h-48 bg-cover bg-center border-y-2 ${!coverUrl && (darkMode ? "capadark" : "capa")}`}
                style={{ backgroundImage: coverUrl ? `url(${coverUrl})` : "none" }}
            ></section>

            {/* Avatar + Editar */}
            <div className={`${darkMode ? "bg-gray-800" : "bg-emerald-500"} flex justify-between`}>
                <div
                    className={`ml-20 -mt-16 w-32 h-32 rounded-full bg-cover bg-center border-4 ${darkMode ? "border-emerald-500 bg-gray-700" : "border-white bg-emerald-300"}`}
                    style={{ backgroundImage: avatarUrl ? `url(${avatarUrl})` : "none" }}
                ></div>

                <Link to="/perfil/editar">
                    <button className="mt-5 mr-20 px-4 py-2 bg-emerald-500 text-white rounded font-semibold">
                        Editar Perfil
                    </button>
                </Link>
            </div>

            {/* Nome / APFs / Bio */}
            <div className={`${darkMode ? "bg-gray-800 border-b border-gray-700" : "bg-emerald-500"} flex justify-between`}>
                <div>
                    <h1 className={`ml-20 mt-5 text-3xl font-bold ${darkMode ? "text-emerald-500" : "text-white"}`}>
                        {user?.name}
                    </h1>

                    <p className={`ml-20 mt-3 mb-5 ${darkMode ? "text-emerald-700" : "text-emerald-100"}`}>
                        {user?.apfs || "APFs não definidos"}
                    </p>
                </div>

                <div>
                    <p className={`mr-20 mt-5 p-4 rounded-xl ${darkMode ? "bg-gray-800 text-emerald-700" : "bg-emerald-400 text-white"}`}>
                        {user?.bio || "Nenhuma biografia adicionada."}
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="pt-10 text-xl">
                <div className="flex justify-around">
                    <h1 className={getTabClasses("Reviews")} onClick={() => setActiveTab("Reviews")}>Reviews</h1>
                    <h1 className={getTabClasses("Comentários")} onClick={() => setActiveTab("Comentários")}>Comentários</h1>
                    <h1 className={getTabClasses("Livros Adicionados")} onClick={() => setActiveTab("Livros Adicionados")}>Livros Adicionados</h1>
                </div>

                <hr className={`ml-20 mr-20 ${darkMode ? "border-gray-700" : "border-gray-300"}`} />

                <div className="px-20 pb-10">
                    <TabContent type={activeTab} darkMode={darkMode} />
                </div>
            </div>

            <Footer />

        </div>
    );
}
