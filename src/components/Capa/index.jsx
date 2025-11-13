import './Capa.css';
import livro1 from '../../assets/livro1.png'
import livro2 from '../../assets/livro2.png'
import livro3 from '../../assets/livro3.png'
import livro4 from '../../assets/livro4.png'

import { useTheme } from '../../context/ThemeContext'; // ✅ Importa o hook customizado

export default function Capa(){
    const { darkMode } = useTheme();

    // Removemos o useState e a função toggleHandleDark, pois o estado
    // é gerenciado centralmente pelo ThemeProvider.

    return(
        <>
        <div className={`flex py-20 justify-center gap-10 border-t-2 h-160 ${darkMode ? 'bg-gray-700 border-t-emerald-500 border-b-2 border-b-emerald-500' : 'bg-emerald-500 border-t-white'}`}>
            <a href="#">
                <img src={livro1} alt="livro1" className={`w-50 border-2  rounded-md ${darkMode ? 'border-emerald-500' : 'border-emerald-100'}`}/>
            </a>
            <div className={`flex flex-col max-w-165 ${darkMode ? 'text-emerald-300' : 'text-white'}`}>
            <h1 className='font-bold text-3xl'>Review da semana</h1>
            <h1 className='text-2xl'>Manifesto do Partido Comunista - Karl Marx e Friedrich Engles</h1>
            <h1 className='text-2xl cursor-default'>&#9733; &#9733; &#9733; &#9733; &#9734;</h1>
            <br />
            <h1>Escrito entre dezembro de 1847 e janeiro de 1848, o Manifesto foi impresso e publicado pela primeira vez em Londres, entre fevereiro e março desse último ano. O pequeno livro é, a um só tempo, documento histórico e material de formação clássico dentro do pensamento marxista, indispensável na formação militante e também de pesquisadores e professores das ciências humanas em geral.</h1>
            </div>
        </div>
        <div>
            <ul className={`mbs flex justify-center gap-20 p-10 ${darkMode ? 'text-emerald-300' : 'text-white'}`}>
                <li className={`flex flex-col p-4 border-2 rounded-md items-center ${darkMode ? 'bg-gray-700 border-emerald-500' : 'bg-emerald-400 border-emerald-100'}`}><img src={livro2} alt="livro2" className='max-w-65'/>
                    <h1>Feliz Ano Novo - Rubem Fonseca</h1>
                </li>
                <li className={`flex flex-col p-4 border-2 rounded-md items-center ${darkMode ? 'bg-gray-700 border-emerald-500' : 'bg-emerald-400 border-emerald-100'}`}><img src={livro3} alt="livro3" className='max-w-65'/>
                    <h1>Kama Sutra - Vatsiaiana</h1>
                </li>
                <li className={`flex flex-col p-4 border-2 rounded-md items-center ${darkMode ? 'bg-gray-700 border-emerald-500' : 'bg-emerald-400 border-emerald-100'}`}><img src={livro4} alt="livro4" className='max-w-65'/>
                    <h1>Quarto de Despejo - Carolina M.</h1>
                </li>
            </ul>
        </div>
        <br />
        <h1 className={`text-2xl text-center ${darkMode ? 'text-emerald-300' : 'text-emerald-500'}`}>Encontre as melhores reviews e títulos em BO.OK</h1>
        </>
    )
}