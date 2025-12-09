// src/pages/Perfil/index.jsx
import React, { useState, useEffect } from 'react';
import './Perfil.css';
import logo from '../../assets/logo.png';
import logodark from '../../assets/logodark.png';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import Footer from '../../components/Footer';
import axios from 'axios';

// Helper para normalizar campos variados vindos do backend
const normalizeUser = (data = {}) => {
  return {
    id: data.id,
    name: data.name ?? data.username ?? data.userName ?? '',
    bio: data.bio ?? data.biography ?? '',
    apfs: data.apfs ?? data.apf ?? '',
    // avatar could be saved as avatar, avatarUrl or avatar_url
    avatar: data.avatar || data.avatarUrl || data.avatar_url || null,
    cover: data.cover || data.coverUrl || data.cover_url || null,
    // keep original object for anything extra
    raw: data
  };
};

// TabContent (mantém sua lógica para Livros Adicionados + fallback para Reviews/Comentários)
const TabContent = ({ type, darkMode }) => {
  const [livros, setLivros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (type !== 'Livros Adicionados') {
      setLivros([]);
      setLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;
    const fetchLivros = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('Você não está logado.');
        const res = await axios.get('http://localhost:4000/livros/meus-livros', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (isMounted) setLivros(res.data);
      } catch (err) {
        if (isMounted) setError(err.response?.data?.message || err.message || 'Erro ao carregar livros.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchLivros();
    return () => { isMounted = false; };
  }, [type]);

  const handleDelete = async (livroId) => {
    if (!window.confirm('Tem certeza?')) return;
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Sessão expirada.');
      await axios.delete(`http://localhost:4000/livros/${livroId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLivros(prev => prev.filter(l => l.id !== livroId));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Falha ao deletar.');
    }
  };

  if (type === 'Reviews' || type === 'Comentários') {
    return (
      <div className="pt-8 text-center">
        <p className={darkMode ? 'text-gray-400' : 'text-gray-700'}>
          Você ainda não tem {type.toLowerCase()} adicionados...
        </p>
      </div>
    );
  }

  if (type === 'Livros Adicionados') {
    if (loading) return <p className="pt-8 text-center">Carregando...</p>;
    if (error) return <p className="pt-8 text-center text-red-500">Erro: {error}</p>;
    return (
      <div className="pt-8">
        {livros.length === 0 ? (
          <div className="text-center">
            <p className={darkMode ? 'text-gray-400' : 'text-gray-700'}>Nenhum livro adicionado...</p>
            <Link to="/livros/add"><button className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded hover:bg-emerald-600">Adicionar livro</button></Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {livros.map((livro) => {
              const imageUrlCompleta = livro.imagem_url ? `http://localhost:4000${livro.imagem_url}` : null;
              return (
                <Link key={livro.id} to={`/livro/${livro.id}`}>
                <div key={livro.id} className={`group relative rounded-lg overflow-hidden shadow p-4 ${darkMode ? 'bg-gray-700 border-2 border-emerald-700' : 'bg-emerald-500'}`}>
                  {imageUrlCompleta ? (
                    <img src={imageUrlCompleta} alt={livro.titulo} className="w-3xl h-40 object-cover border border-emerald-700 rounded-2xl" />
                  ) : (
                    <div className="w-full h-40 bg-gray-200 rounded mb-2" />
                  )}
                  <h3 className={`font-semibold mt-2 ${darkMode ? 'text-emerald-500' : 'text-white'}`}>{livro.titulo}</h3>
                  <p className={`text-sm opacity-75 ${darkMode ? 'text-emerald-500' : 'text-white'}`}>{livro.autor}</p>
                  <div className="flex justify-between mt-3">
                    <button onClick={() => handleDelete(livro.id)} className={`text-sm ${darkMode ? 'text-red-500' : 'text-red-700'}`}>Remover</button>
                  </div>
                </div>
              </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return <p>Selecione uma aba.</p>;
};


export default function Perfil() {
  const { darkMode } = useTheme();
  const { logout, user } = useAuth(); // user do contexto
  const [activeTab, setActiveTab] = useState('Livros Adicionados');
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState(null);

  // forçar re-fetch quando o contexto 'user' muda (por exemplo após refreshUser())
  useEffect(() => {
    console.log('🔄 Iniciando fetch do perfil...');
  console.log('🔑 Token no localStorage:', localStorage.getItem('token'));
  
    const fetchProfile = async () => {
      setLoadingProfile(true);
      setProfileError(null);
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('Usuário não autenticado.');

        const res = await axios.get('http://localhost:4000/api/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile(normalizeUser(res.data));
      } catch (err) {
        // se o contexto tem algum dado mínimo (name), use ele como fallback
        if (user) setProfile(normalizeUser(user));
        else setProfile(null);

        setProfileError(err.response?.data?.message || err.message || 'Não foi possível carregar o perfil.');
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
    // re-executa sempre que o objeto user do contexto mudar
  }, [user]);

  // controlar tabs
  const handleTabClick = (tabName) => setActiveTab(tabName);

  const getTabClasses = (tabName) => {
    const base = `cursor-pointer transition-all duration-300 ease-in-out pb-2 border-b-4 ${darkMode ? '' : ''}`;
    const active = `font-bold border-emerald-500 text-emerald-500 ${darkMode ? '' : ''}`;
    const inactive = `font-semibold border-transparent ${darkMode ? 'text-gray-800 hover:border-gray-800' : 'text-gray-400 hover:border-gray-400'}`;
    return `${base} ${activeTab === tabName ? active : inactive}`;
  };

  // resolve a URL da imagem cobrindo vários nomes: avatar / avatarUrl / avatar_url
  const resolveImageUrl = (maybe) => {
    if (!maybe) return null;
    // se já contém http, retorna direto
    if (maybe.startsWith('http')) return maybe;
    // se começou com /uploads, prefixa com host
    if (maybe.startsWith('/')) return `http://localhost:4000${maybe}`;
    return `http://localhost:4000/${maybe}`;
  };

  const avatarUrl = resolveImageUrl(profile?.avatar ?? profile?.raw?.avatar ?? profile?.raw?.avatarUrl ?? profile?.raw?.avatar_url ?? null);
  const coverUrl = resolveImageUrl(profile?.cover ?? profile?.raw?.cover ?? profile?.raw?.coverUrl ?? profile?.raw?.cover_url ?? null);

  // ingresso: se backend não fornecer, exibe ano atual
  const ingresso = profile?.raw?.ingresso || new Date().getFullYear();

  if (loadingProfile) {
    return <div className="min-h-screen flex items-center justify-center"><p>Carregando perfil...</p></div>;
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
      <header className={`pl-50 pr-50 p-6 justify-between items-center gap-20 flex ${darkMode ? 'bg-gray-700 border-b border-emerald-500' : 'bg-emerald-500 border-b border-white'}`}>
        <Link to="/"><img src={darkMode ? logodark : logo} alt="logo" className="w-20" /></Link>
        <button onClick={logout} className={`flex items-center gap-2 rounded-md py-2 px-3 cursor-pointer ${darkMode ? 'text-emerald-300 border-emerald-300 border' : 'bg-white text-emerald-500'}`} title="Sair da conta">Sair</button>
      </header>

      <section
        className={`h-48 bg-cover bg-center ${!coverUrl && (darkMode ? 'capadark' : 'capa')}`}
        style={{ backgroundImage: coverUrl ? `url(${coverUrl})` : 'none' }}
      ></section>

      <div className={`flex justify-between ${darkMode ? 'border-t border-emerald-500 bg-gray-700' : 'bg-emerald-500 border-t border-white'}`}>
        <div
          className={`ml-20 -mt-16 w-32 h-32 rounded-full border-4 bg-cover bg-center ${darkMode ? 'border-emerald-500 bg-gray-700' : 'border-white bg-emerald-300'}`}
          style={{ backgroundImage: avatarUrl ? `url(${avatarUrl})` : 'none' }}
        ></div>
        <div>
          <Link to="/perfil/editar">
            <button className={`mt-5 mr-20 px-4 py-2 rounded font-semibold border-2 ${darkMode ? 'bg-gray-700 text-emerald-500' : 'bg-emerald-500 text-white border-white'}`}>Editar Perfil</button>
          </Link>
        </div>
      </div>

      <div className={`flex justify-between ${darkMode ? 'bg-gray-700 border-b-2 border-emerald-500' : 'bg-emerald-500'}`}>
        <div>
          <h1 className={`text-3xl font-bold mt-5 ml-20 ${darkMode ? 'text-emerald-400' : 'text-white'}`}>
            {profile?.name || 'Nome do Usuário'}
          </h1>
          <p className={`mt-5 mb-5 ml-20 ${darkMode ? 'text-emerald-500' : 'text-emerald-100'}`}>
            {profile?.apfs || 'APFs'} {/* Ingressou em {ingresso} */}
            <span className="ml-2 text-sm opacity-80">• Ingressou em {ingresso}</span>
          </p>
        </div>
        <div>
          <p className={`mr-20 mt-5 p-5 rounded-xl ${darkMode ? 'bg-gray-800 text-emerald-700' : 'bg-emerald-400 text-emerald-100'}`}>
            {profile?.bio || 'Bio do usuário...'}
          </p>
        </div>
      </div>

      <div>
        <div className={`flex justify-around text-2xl font-semibold pt-10 ${darkMode ? 'text-emerald-500' : 'text-gray-400'}`}>
          <h1 className={getTabClasses('Reviews')} onClick={() => handleTabClick('Reviews')}>Reviews</h1>
          <h1 className={getTabClasses('Comentários')} onClick={() => handleTabClick('Comentários')}>Comentários</h1>
          <h1 className={getTabClasses('Livros Adicionados')} onClick={() => handleTabClick('Livros Adicionados')}>Livros Adicionados</h1>
        </div>
        <hr className={`ml-20 mr-20 ${darkMode ? 'border-gray-800' : 'border-gray-400'}`} />
        <div className="px-20 pb-10">
          <TabContent type={activeTab} darkMode={darkMode} />
        </div>
      </div>

      <Footer />
    </div>
  );
}
