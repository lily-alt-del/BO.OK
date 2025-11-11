import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';
import './Head.css';

export default function Head({ profile, handleLogout }) {

    const AuthSection = () => {
        if (profile) {
            return (
                <div className='flex items-center gap-4'>
                    <span className='text-white font-medium'>
                        Olá, {profile.name}!
                    </span>
                    <button 
                        onClick={handleLogout}
                        className='bg-white text-emerald-500 rounded-md py-2 px-3 cursor-pointer flex items-center gap-1 hover:bg-emerald-100 transition duration-150'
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
                    <Link to="/login" className='bg-white text-emerald-500 rounded-md py-2 px-3 cursor-pointer hover:bg-emerald-100 transition duration-150'>
                        Entrar
                    </Link>
                    <Link to="/signup" className='text-white py-2 px-3 cursor-pointer hover:bg-emerald-600 rounded-md transition duration-150'>
                        Cadastre-se
                    </Link>
                </div>
            );
        }
    };

    return (
        <header className='flex bg-emerald-500 p-6 justify-around items-center gap-20 shadow-md'>
            
            <Link to="/" className="flex items-center gap-2">
                <img src={logo} alt="logo" className="w-20" />
            </Link>

            <div className='block sm:flex text-emerald-500 bg-white p-2 rounded-3xl items-center appearance-none'>
                <input
                    type="text"
                    placeholder='Procurar'
                    className='text-emerald-500 border-none outline-none bg-transparent placeholder-emerald-400'
                />
                <button className='px-3 border-l-2 border-emerald-400'>
                    <ion-icon name="search-outline"></ion-icon>
                </button>
            </div>

            <AuthSection />
        </header>
    );
}
