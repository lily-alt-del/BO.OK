import React, { useState } from 'react';
import './Perfil.css';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Footer from '../../components/Footer';

// Componente de Conteúdo de Exemplo para as abas
const TabContent = ({ type }) => {
    let content;
    switch (type) {
        case 'Reviews':
            content = (
                <>
                <br />
                    <p>Você ainda não tem reviews adicionadas...</p>
                </>
            );
            break;
        case 'Comentários':
            content = (
                <>
                <br />
                    <p>Você ainda não tem comentários adicionados...</p>
                </>
            );
            break;
        case 'Livros Adicionados':
            content = (
                <>
                <br />
                    <p>Você ainda não adicionou nenhum livro...</p>

                    <button className="mt-2 px-4 py-2 bg-emerald-500 text-white rounded hover:bg-emerald-600 transition duration-200">Adicionar livro</button>
                </>
            );
            break;
        default:
            content = <p>Selecione uma aba para visualizar o conteúdo.</p>;
    }

    return <div>{content}</div>;
};

export default function Perfil( handleLogout ) {

    const { darkMode } = useTheme();
    const [activeTab, setActiveTab] = useState('Reviews'); // Estado para controlar a aba ativa

    // 2. Função de Manipulação de Clique
    const handleTabClick = (tabName) => {
        // Se a aba clicada já estiver ativa, desativa (fecha). Caso contrário, ativa a nova aba.
        setActiveTab(activeTab === tabName ? tabName : tabName);
    };

    // 3. Função para aplicar as classes de estilo, incluindo o destaque
    const getTabClasses = (tabName) => {
        const base = `cursor-pointer transition-all duration-300 ease-in-out pb-2 border-b-4`;
        
        // Estilos para a aba ativa: font-bold e borda mais grossa (border-b-4)
        const active = `font-bold ${darkMode ? 'border-emerald-500 text-emerald-500' : 'border-emerald-500 text-emerald-500'}`;
        
        // Estilos para a aba inativa: font-semibold (padrão) e borda transparente (border-b-4)
        const inactive = `font-semibold ${darkMode ? 'border-transparent text-emerald-500 hover:border-emerald-700' : 'border-transparent text-emerald-300 hover:border-emerald-500'}`;

        return `${base} ${activeTab === tabName ? active : inactive}`;
    };

    return (
        <div className={`${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
            <header className={`pl-50 pr-50 bg-emerald-500 p-6 justify-between items-center gap-20 flex ${darkMode ? 'dark-mode bg-gray-700' : ''}`}>
                        
                <Link to="/">
                    <img src={darkMode ? logodark : logo} alt="logo" className="w-20" />
                </Link>
                <button onClick={handleLogout} className={`flex items-center gap-2 rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300 border-emerald-300 border' : 'bg-white text-emerald-500'}`}title="Sair da conta">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-log-out">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                        <polyline points="16 17 21 12 16 7"/>
                        <line x1="21" x2="9" y1="12" y2="12"/>
                    </svg>Sair
                </button>
            </header>

            <section className={`border-t-2 border-b-2 ${darkMode ? 'capadark border-t-emerald-500 border-b-emerald-500' : 'capa border-t-white border-b-white'}`}></section>
            <div className={`flex justify-between ${darkMode ? '' : 'bg-emerald-500'}`}>
                <div className={`ml-20 round border-2 mbls ${darkMode ? 'fotoperfil-dark border-emerald-500' : 'fotoperfil border-white'}`}></div>
                <div>
                    <button className={`mt-5 mr-20 px-4 py-2 rounded font-semibold border-2 ${darkMode ? 'bg-emerald-500 text-gray-700' : 'bg-emerald-500 text-white border-white'}`}>Editar Perfil</button>
                </div>
            </div>

            <div className={`flex justify-between ${darkMode ? 'border-b-2 border-b-emerald-500' : 'bg-emerald-500'}`}>
                <div>
                    <h1 className={`text-3xl font-bold mt-5 ml-20 ${darkMode ? 'text-emerald-500' : 'text-white'}`}>Nome do Usuário</h1> {/* Substitua pelo nome no banco de dados */}
                    <p className={`mt-5 mb-5 ml-20 ${darkMode ? 'text-emerald-700' : 'text-emerald-100'}`}>APFs // Ingressou em Novembro de 2025</p> {/* Substitua pelo número de APFs no banco de dados */}
                </div>
                <div>
                    <p className={`mr-20 mt-5 p-5 rounded-xl ${darkMode ? 'bg-gray-800 text-emerald-700' : 'bg-emerald-400 text-emerald-100'}`}>Bio do usuário: uma breve descrição sobre ele.</p> {/* Substitua pela bio no banco de dados */}
                    </div>
            </div>

            <div>
                <div className={`flex justify-around text-2xl font-semibold pt-10 ${darkMode ? 'text-emerald-500' : 'text-emerald-300'}`}>
                    {/* 3. Aplicação do Event Handler e Classes Condicionais */}
                    <h1 
                        className={getTabClasses('Reviews')}
                        onClick={() => handleTabClick('Reviews')}
                    >
                        Reviews
                    </h1>
                    <h1 
                        className={getTabClasses('Comentários')}
                        onClick={() => handleTabClick('Comentários')}
                    >
                        Comentários
                    </h1>
                    <h1 
                        className={getTabClasses('Livros Adicionados')}
                        onClick={() => handleTabClick('Livros Adicionados')}
                    >
                        Livros Adicionados
                    </h1>
                </div>
                {/* Removendo a <hr> duplicada, pois a borda inferior dos títulos já serve como separador */}
                <hr className={`ml-20 mr-20 ${darkMode ? 'border-emerald-500' : 'border-emerald-300'}`}/>

                {/* 4. Renderização Condicional do Conteúdo */}
                <div className="px-20 pb-10">
                    {activeTab && <TabContent type={activeTab} darkMode={darkMode} />}
                </div>
            </div>

            <Footer/>
        </div>
    );
};