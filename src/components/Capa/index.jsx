import './Capa.css';
import { Link } from 'react-router-dom'
import livro1 from '../../assets/livro1.png'
import livro2 from '../../assets/livro2.png'
import livro3 from '../../assets/livro3.png'
import livro4 from '../../assets/livro4.png'

export default function Capa(){
    return(
        <>
        
        <div className='bg-emerald-400 flex flex-col md:flex-row pb-30 justify-center sm:items-center md:gap-10 border-t-2 border-t-white h-160'>
            <a href="#" className=' flex justify-center items-center'>
                <img src={livro1} alt="livro1" className='w-50 border-2 border-emerald-100 rounded-md mx-auto'/>
            </a>
            <div className='flex flex-col text-white max-w-165 justify-center'>
                <h1 className='font-bold md:text-3xl text-2xl'>Review da semana</h1>
                <h1 className='md:text-2xl'>Manifesto do Partido Comunista - Karl Marx e Friedrich Engles</h1>
                <h1 className='block lg:text-2xl cursor-pointer'>&#9733; &#9733; &#9733; &#9733; &#9734;</h1>
                <br />
                <h1 className='block'>Escrito entre dezembro de 1847 e janeiro de 1848, o Manifesto foi impresso e publicado pela primeira vez em Londres, entre fevereiro e março desse último ano. O pequeno livro é, a um só tempo, documento histórico e material de formação clássico dentro do pensamento marxista, indispensável na formação militante e também de pesquisadores e professores das ciências humanas em geral.</h1>
            </div>
        </div>
        <div>
            <ul className='mbs flex justify-center gap-20 p-10 text-white'>
                <li className='flex flex-col bg-emerald-400 p-4 border-2 border-emerald-100 rounded-md items-center'><img src={livro2} alt="livro2" className='w-65'/>
                    <h1>Feliz Ano Novo - Rubem Fonseca</h1>
                </li>
                <li className='flex flex-col bg-emerald-400 p-4 border-2 border-emerald-100 rounded-md items-center'><img src={livro3} alt="livro3" className='w-65'/>
                    <h1>Kama Sutra - Vatsiaiana</h1>
                </li>
                <li className='flex flex-col bg-emerald-400 p-4 border-2 border-emerald-100 rounded-md items-center'><img src={livro4} alt="livro4" className='w-65'/>
                    <h1>Quarto de Despejo - Carolina M.</h1>
                </li>
            </ul>
        </div>
        <br />
        <h1 className='text-2xl text-emerald-500 text-center'>Encontre as melhores reviews e títulos em BO.OK</h1>
        </>
    )
}