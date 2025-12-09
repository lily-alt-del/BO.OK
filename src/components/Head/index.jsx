import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import './Head.css';

export default function Head() {
    const { darkMode } = useTheme();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    
    const [isDropdownOpen, setDropdownOpen] = useState(false);
    const [termoPesquisa, setTermoPesquisa] = useState('');
    const dropdownRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);

    // Função de pesquisa
    const handlePesquisa = (e) => {
        e.preventDefault();
        
        if (!termoPesquisa.trim()) {
            return;
        }
        
        fazerPesquisa(termoPesquisa);
    };

    const fazerPesquisa = async (termo) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            const response = await fetch(
                `http://localhost:4000/livros/pesquisar?q=${encodeURIComponent(termo)}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            
            if (response.ok) {
                const data = await response.json();
                if (data.livros.length > 0) {
                    navigate(`/livro/${data.livros[0].id}`);
                    setTermoPesquisa('');
                } else {
                    alert('Nenhum livro encontrado.');
                }
            }
        } catch (error) {
            console.error('Erro na pesquisa:', error);
            alert('Erro ao pesquisar.');
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handlePesquisa(e);
        }
    };

    // ===========================================================
    //      COMPONENTE AuthSection DEFINIDO ANTES DE SER USADO
    // ===========================================================
    const AuthSection = () => {
        if (user) {
            // Usuário está LOGADO
            return (
                <div className='relative' ref={dropdownRef}>
                    <button 
                        onClick={() => setDropdownOpen(!isDropdownOpen)}
                        className={`flex items-center gap-2 rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300 border-emerald-300 border' : 'bg-white text-emerald-500'}`}
                    >
                        <span className={`font-medium ${darkMode ? 'text-emerald-300' : 'text-emerald-500'}`}>
                            {user?.name || 'Usuário'}
                        </span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </button>

                    {isDropdownOpen && (
                        <div className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg z-20 ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                            <div className="py-1">
                                <Link 
                                    to="/perfil" 
                                    className={`block w-full text-left px-4 py-2 text-sm ${darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}
                                    onClick={() => setDropdownOpen(false)}
                                >
                                    Perfil
                                </Link>
                                <Link 
                                    to="/livros/add" 
                                    className={`block w-full text-left px-4 py-2 text-sm ${darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}
                                    onClick={() => setDropdownOpen(false)}
                                >
                                    Adicionar Livro
                                </Link>
                                <div className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}></div>
                                <button 
                                    onClick={() => { logout(); setDropdownOpen(false); }}
                                    className={`flex items-center gap-2 w-full text-left px-4 py-2 text-sm ${darkMode ? 'text-red-400 hover:bg-gray-700' : 'text-red-600 hover:bg-gray-100'}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                                        <polyline points="16 17 21 12 16 7"/>
                                        <line x1="21" x2="9" y1="12" y2="12"/>
                                    </svg>
                                    Sair
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            );
        } else {
            // Usuário está DESLOGADO
            return (
                <div className='flex gap-4'>
                    <Link 
                        to="/login" 
                        className={`rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'bg-gray-700 text-emerald-300 border-emerald-500 border' : 'bg-white text-emerald-500'}`}
                    >
                        Entrar
                    </Link>
                    <Link 
                        to="/cadastro" 
                        className={`py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300' : 'text-white'}`}
                    >
                        Cadastre-se
                    </Link>
                </div>
            );
        }
    };

    // ===========================================================
    //      RETURN PRINCIPAL (usa AuthSection que já foi definido)
    // ===========================================================
    return (
        <header className={`flex bg-emerald-500 p-6 justify-around items-center gap-20 ${darkMode ? 'dark-mode bg-gray-700' : ''}`}>
            <Link to="/" className="flex items-center gap-2">
                <img src={darkMode ? logodark : logo} alt="logo" className="w-20" />
            </Link>
            
            {/* Barra de pesquisa funcional */}
            <form 
                onSubmit={handlePesquisa} 
                className={`search-bar flex p-2 rounded-3xl ${darkMode ? 'bg-gray-700 text-emerald-300 border-emerald-500 border' : 'bg-white text-emerald-500'}`}
            >
                <input 
                    type="text" 
                    placeholder='Pesquisar livros...' 
                    value={termoPesquisa}
                    onChange={(e) => setTermoPesquisa(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className={`flex-1 text-emerald-600 dark:text-emerald-300 border-none outline-none bg-transparent placeholder-emerald-400 dark:placeholder-emerald-300 px-3`}
                />
                <button 
                    type="submit"
                    className='px-3 border-l-2 border-emerald-400 flex items-center justify-center'
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                </button>
            </form>
            
            {/* Usando AuthSection que já foi definido */}
            <AuthSection />
        </header>
    );
}