import './Footer.css';
import { useTheme } from '../../context/ThemeContext';

export default function Footer(){
    const { darkMode, toggleDarkMode } = useTheme();

    return(
        <>
        <div className={`flex justify-center items-center p-6 mt-10 border-t-2 gap-20 ${darkMode ? 'bg-gray-700 border-t-emerald-500 text-emerald-300' : 'bg-emerald-500 border-t-white text-white'}`}>
            <h1>© 2025 BO.OK. Todos os direitos reservados.</h1>
            <div className={`rounded-full cursor-pointer text-2xl p-2 px-3 border ${darkMode ? 'text-emerald-300 border-emerald-500 px-4' : 'text-white border-white'}`} onClick={toggleDarkMode}>
                <button className='cursor-pointer'>{darkMode ? <p>&#9790;</p> : <p>&#9788;</p> }</button>
            </div>
        </div>
        </>
    )
}