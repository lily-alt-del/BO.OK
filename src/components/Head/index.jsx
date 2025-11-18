import React from 'react';
import './Head.css';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext'; // ✅ Importa o hook customizado

export default function Head({ profile }) {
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