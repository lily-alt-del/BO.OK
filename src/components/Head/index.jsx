import './Head.css';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext'; // ✅ Importa o hook customizado

export default function Head(){
    const { darkMode, toggleDarkMode } = useTheme();
    // A função toggleHandleDark agora é simplesmente toggleDarkMode
    // e não precisa ser definida aqui, pois vem do contexto.

    return(
        <>
        <div className={`flex bg-emerald-500 p-6 justify-around items-center gap-20 ${darkMode ? 'dark-mode bg-gray-700' : ''}`}>
            <a href="#">
                <img src={darkMode ? logodark : logo} alt="logo" className='w-20'/>
            </a>

            <div className={`search-bar sm:flex p-2 rounded-3xl ${darkMode ? 'bg-gray-700 text-emerald-300 border-emerald-500 border' : 'bg-white text-emerald-500'}`}>
                <input type="text" placeholder='Procurar' className={`text-emerald-300 border-none outline-none bg-transparent placeholder-emerald-300`}/>
                <div className='location'>
                    <button className='px-3 border-l-2 border-emerald-400'>
                    <ion-icon name="search-outline"></ion-icon>
                    </button>
                </div>
            </div>

            <div className='flex gap-4'>
                <Link to="/login">
                <div className={`rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'bg-gray-700 text-emerald-300 border-emerald-500 border' : 'bg-white text-emerald-500'}`}>
                Entrar
                </div>
                </Link>
                <Link to="/cadastro">
                <div className={`py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300' : 'text-white'}`}>
                Cadastrar
                </div>
                </Link>
            </div>
        </div>
        </>
    )
}