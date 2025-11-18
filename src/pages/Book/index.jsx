import './Book.css';
import Footer from '../../components/Footer';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { useTheme } from '../../context/ThemeContext';
import { Link } from 'react-router-dom';

export default function Book() {
    const { darkMode } = useTheme();

    return (
        <div className={`${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
            <header className={`pl-50 pr-50 bg-emerald-500 p-6 justify-between items-center gap-20 flex border-b-2 ${darkMode ? 'dark-mode bg-gray-700 border-b-emerald-500' : 'border-b-white'}`}>
                        
                <Link to="/">
                    <img src={darkMode ? logodark : logo} alt="logo" className="w-20" />
                </Link>
            </header>

            <div className={`flex py-20 justify-center gap-20 h-160 ${darkMode ? 'bg-gray-700 0 ' : 'bg-emerald-500'}`}>
                <img src="#" alt="#" className={`w-50 border-2  rounded-md ${darkMode ? 'border-emerald-500' : 'border-emerald-100'}`}/>

                <div className={`flex flex-col max-w-165 ${darkMode ? 'text-emerald-300' : 'text-white'}`}>
                    <h1 className={`text-2xl font-bold`}>Nome do livro - Autor do livro </h1>
                    <h1 className={`text-2xl cursor-default`}>&#9733; &#9733; &#9733; &#9733; &#9734;</h1> {/*Avaliação por estrelas*/}
                    <br />
                    <h1>Lorem ipsum dolor, sit amet consectetur adipisicing elit. Deleniti iusto voluptatem tenetur ratione impedit, nulla perferendis magni recusandae modi voluptatibus odio eaque blanditiis esse aliquid atque est tempora. Nisi, sint.</h1> {/* Descrição/sinopse do livro */}
                    <br />
                    <br />
                    <br />
                    <div className='grid-cols-2'>
                        <ul className='col'>
                            <li>País de origem: xx</li>
                            <li>Língua matriz: xx</li>
                            <li>Ano de publicação: xx</li>
                            <li>Duração da leitura: xx</li>
                            <li>Editora: xx</li>
                            <li>Número de páginas: xx</li>
                        </ul>
                        <br />
                        <br />
                        <div>
                            <h1 className='font-bold'>Tags: </h1>
                        </div>
                    </div>
                </div>

            </div>
            
            <Footer />
        </div>
    );
}