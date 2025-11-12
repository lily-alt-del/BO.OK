import React from 'react';
import './Head.css';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext'; // ✅ Importa o hook customizado

export default function Head({ profile, handleLogout }) {
    const { darkMode } = useTheme();
    // A função toggleHandleDark agora é simplesmente toggleDarkMode
    // e não precisa ser definida aqui, pois vem do contexto.

    const AuthSection = () => {
        if (profile) {
            return (
                <div className='flex items-center gap-4'>
                    <span className={`font-medium ${darkMode ? 'border p-2 px-3 rounded-md text-emerald-300' : 'text-white'}`}>
                        {profile.name}
                    </span>
                    <button 
                        onClick={handleLogout}
                        className={`flex items-center gap-2 rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300 border-emerald-300 border' : 'bg-white text-emerald-500'}`}
                        title="Sair da conta"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-log-out">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                            <polyline points="16 17 21 12 16 7"/>
                            <line x1="21" x2="9" y1="12" y2="12"/>
                        </svg>
                        Sair
                    </button>
                </div>
            );
        } else {
            return (
                <div className='flex gap-4'>
                    <Link to="/login" className={`rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'bg-gray-700 text-emerald-300 border-emerald-500 border' : 'bg-white text-emerald-500'}`}>
                        Entrar
                    </Link>
                    <Link to="/cadastro" className={`py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300' : 'text-white'}`}>
                        Cadastre-se
                    </Link>
                </div>
            );
        }
    };

    return (
        <header className={`flex bg-emerald-500 p-6 justify-around items-center gap-20 ${darkMode ? 'dark-mode bg-gray-700' : ''}`}>
            
            <Link to="/" className="flex items-center gap-2">
                <img src={darkMode ? logodark : logo} alt="logo" className="w-20" />
            </Link>

            <div className={`search-bar sm:flex p-2 rounded-3xl ${darkMode ? 'bg-gray-700 text-emerald-300 border-emerald-500 border' : 'bg-white text-emerald-500'}`}>
                <input
                    type="text"
                    placeholder='Procurar'
                    className={`text-emerald-300 border-none outline-none bg-transparent placeholder-emerald-300`}
                />
                <button className='px-3 border-l-2 border-emerald-400'>
                    <ion-icon name="search-outline"></ion-icon>
                </button>
            </div>

            <AuthSection />
        </header>
    );
}