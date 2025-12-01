import './Livro.css';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import Footer from '../../components/Footer';
import livro1 from '../../assets/livro1.png';

export default function Livro() {
    const { darkMode } = useTheme();

    return (
        <div className={`${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
            <header className={`pl-50 pr-50 bg-emerald-500 p-6 justify-between items-center gap-20 flex ${darkMode ? 'dark-mode bg-gray-700' : ''}`}>
                <Link to="/">
                    <img src={darkMode ? logodark : logo} alt="logo" className="w-20" />
                </Link>
                <button onClick={() => { logout();}} className={`flex items-center gap-2 rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300 border-emerald-300 border' : 'bg-white text-emerald-500'}`}title="Sair da conta">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-log-out">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                        <polyline points="16 17 21 12 16 7"/>
                        <line x1="21" x2="9" y1="12" y2="12"/>
                    </svg>Sair
                </button>
            </header>
            
            <div className={`flex py-20 justify-center gap-10 border-t-2  ${darkMode ? 'bg-gray-700 border-t-emerald-500 border-b-2 border-b-emerald-500' : 'bg-emerald-500 border-t-white'}`}>
                <a href="#">
                    <img src={livro1} alt="livro1" className={`w-100 border-2  rounded-md ${darkMode ? 'border-emerald-500' : 'border-emerald-100'}`}/>
                </a>
                <div className={`flex flex-col max-w-165 ${darkMode ? 'text-emerald-300' : 'text-white'}`}>
                    <h1 className='text-3xl font-bold'>Manifesto do Partido Comunista - Karl Marx e Friedrich Engles</h1>
                    <h1 className='text-3xl cursor-default'>&#9733; &#9733; &#9733; &#9733; &#9734;</h1>
                    <br />
                    <h1>Escrito entre dezembro de 1847 e janeiro de 1848, o Manifesto foi impresso e publicado pela primeira vez em Londres, entre fevereiro e março desse último ano. O pequeno livro é, a um só tempo, documento histórico e material de formação clássico dentro do pensamento marxista, indispensável na formação militante e também de pesquisadores e professores das ciências humanas em geral.</h1>
                    <br />
                    <br />

                <div className='flex flex-row gap-10'>
                    <div>
                        <h1 className='font-bold flex flex-row gap-2'>País de origem: 
                            <p className='font-normal'>Inglaterra</p>
                        </h1>
                        <h1 className='font-bold flex flex-row gap-2'>Língua matriz: 
                            <p className='font-normal'>Alemão</p>
                        </h1>
                        <h1 className='font-bold flex flex-row gap-2'>Ano de publicação: 
                            <p className='font-normal'>1848</p>
                        </h1>
                        <h1 className='font-bold flex flex-row gap-2'>Duração da leitura: 
                            <p className='font-normal'>Rápida</p>
                        </h1>
                        <h1 className='font-bold flex flex-row gap-2'>Editora: 
                            <p className='font-normal'>Paz & Terra</p>
                        </h1>
                        <h1 className='font-bold flex flex-row gap-2'>Número de páginas: 
                            <p className='font-normal'>80</p>
                        </h1>
                    </div>

                    <br />

                    <div>
                        <h1 className='text-2xl font-bold'>Tags</h1>
                        <ul className='grid grid-cols-3'>
                            <li>História</li>
                            <li>Filosofia</li>
                            <li>Sociologia</li>
                            <li>Comunismo</li>
                            <li>Capitalismo</li>
                            <li>Revolta</li>
                            <li>Revolucionário</li>
                        </ul>
                    </div>
                </div>

                </div>
            </div>

            <Footer/>
        </div>
    )
}