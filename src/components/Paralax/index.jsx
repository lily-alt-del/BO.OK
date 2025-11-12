import './Paralax.css'
import livro2 from '../../assets/livro2.png'
import livro3 from '../../assets/livro3.png'
import livro4 from '../../assets/livro4.png'
import livro5 from '../../assets/livro5.png'
import { useTheme } from '../../context/ThemeContext';

export default function Capa(){
    const { darkMode } = useTheme();
    
    return(
        <>
        <br />
        <section className={`${darkMode ? 'dark-paralax' : 'paralax'}`}></section>
        <br />
        <div>
            <h1 className={`text-3xl px-20 ${darkMode ? 'text-emerald-300' : 'text-emerald-500'}`}>Principais escolhas</h1>
            <br />
            <ul className={`flex justify-center gap-10 p-10 ${darkMode ? 'text-emerald-300' : 'text-white'}`}>
                <li className={`flex flex-col p-4 border-2 rounded-md items-center ${darkMode ? 'bg-gray-700 border-emerald-500' : 'bg-emerald-400 border-emerald-100'}`} ><img src={livro2} alt="livro2" className='w-50'/>Feliz Ano Novo - Rubem F.</li>
                <li className={`flex flex-col p-4 border-2 rounded-md items-center ${darkMode ? 'bg-gray-700 border-emerald-500' : 'bg-emerald-400 border-emerald-100'}`}><img src={livro3} alt="livro3" className='w-50'/>Kama Sutra - Vatsiaiana</li>
                <li className={`flex flex-col p-4 border-2 rounded-md items-center ${darkMode ? 'bg-gray-700 border-emerald-500' : 'bg-emerald-400 border-emerald-100'}`}><img src={livro4} alt="livro4" className='w-50'/>Quarto de Despejo - Carolina M.</li>
                <li className={`flex flex-col p-4 border-2 rounded-md items-center ${darkMode ? 'bg-gray-700 border-emerald-500' : 'bg-emerald-400 border-emerald-100'}`}><img src={livro5} alt="livro5" className='w-50'/>O Prríncipe Cruel - Holly Black</li>
            </ul>
        </div>
        </>
    )
}