import './Perfil.css';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Footer from '../../components/Footer';

export default function Perfil() {

    const { darkMode } = useTheme();

    return (
        <div className={`${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
            <header className={`pl-50 bg-emerald-500 p-6 justify-around items-center gap-20 ${darkMode ? 'dark-mode bg-gray-700' : ''}`}>
                        
                <Link to="/perfil">
                    <img src={darkMode ? logodark : logo} alt="logo" className="w-20" />
                </Link>
            </header>

            <section className={`border-t-2 border-b-2 ${darkMode ? 'capadark border-t-emerald-500 border-b-emerald-500' : 'capa border-t-white border-b-white'}`}></section>
            <div className={`flex justify-between ${darkMode ? '' : 'bg-emerald-500'}`}>
                <div className={`ml-20 round border-2 mbs ${darkMode ? 'fotoperfil-dark border-emerald-500' : 'fotoperfil border-white'}`}></div>
                <div>
                    <button className={`mt-5 mr-20 px-4 py-2 rounded font-semibold border-2 ${darkMode ? 'bg-emerald-500 text-gray-700' : 'bg-emerald-500 text-white border-white'}`}>Editar Perfil</button>
                </div>
            </div>

            <div className={`flex justify-between ${darkMode ? 'border-b-2 border-b-emerald-500' : 'bg-emerald-500'}`}>
                <div>
                    <h1 className={`text-3xl font-bold mt-5 ml-20 ${darkMode ? 'text-emerald-500' : 'text-white'}`}>Nome do Usuário</h1> {/* Substitua pelo nome no banco de dados */}
                    <p className={`mt-5 mb-5 ml-20 ${darkMode ? 'text-emerald-700' : 'text-emerald-100'}`}>APFs // Ingressou em Novembro de 2025</p> {/* Substitua pelo número de APFs no banco de dados */}
                </div>
                <div>
                    <p className={`mr-20 mt-5 p-5 rounded-xl ${darkMode ? 'bg-gray-800 text-emerald-700' : 'bg-emerald-400 text-emerald-100'}`}>Bio do usuário: uma breve descrição sobre ele.</p> {/* Substitua pela bio no banco de dados */}
                    </div>
            </div>

            <div className={`p-96`}></div>

            <Footer/>
        </div>
    );
};