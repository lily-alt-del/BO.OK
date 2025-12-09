// pages/EditBook/EditBookPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../../components/Head';
import { useTheme } from '../../context/ThemeContext'; 
import axios from 'axios';

function EditBookPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { darkMode } = useTheme();

  const [formData, setFormData] = useState({
    titulo: '',
    autor: '',
    paginas: '',
    ano_lancamento: '',
    Pais: '',
    lingua_matris: '',
    duracao_leitura: '',
    editora: '',
    descricao_livro: '',
  });
  
  const [imagem, setImagem] = useState(null);
  const [imagemAtual, setImagemAtual] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [carregandoLivro, setCarregandoLivro] = useState(true);
  const [isOwner, setIsOwner] = useState(false);

  // Carrega os dados do livro ao montar a página
  useEffect(() => {
    const fetchLivro = async () => {
      try {
        setCarregandoLivro(true);
        const token = localStorage.getItem('token');
        
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await axios.get(`http://localhost:4000/livros/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const livro = response.data;
        
        // Verifica se o usuário é o dono do livro
        const userId = JSON.parse(atob(token.split('.')[1])).id;
        if (livro.criadoPor.toString() !== userId.toString()) {
          setIsOwner(false);
          setError('Você não tem permissão para editar este livro.');
          return;
        }

        setIsOwner(true);
        
        // Preenche o formulário com os dados atuais
        setFormData({
          titulo: livro.titulo || '',
          autor: livro.autor || '',
          paginas: livro.paginas || '',
          ano_lancamento: livro.ano_lancamento || '',
          Pais: livro.Pais || '',
          lingua_matris: livro.lingua_matris || '',
          duracao_leitura: livro.duracao_leitura || '',
          editora: livro.editora || '',
          descricao_livro: livro.descricao_livro || '',
        });

        if (livro.imagem_url) {
          setImagemAtual(`http://localhost:4000${livro.imagem_url}`);
        }

      } catch (err) {
        console.error('Erro ao carregar livro:', err);
        setError('Erro ao carregar dados do livro.');
      } finally {
        setCarregandoLivro(false);
      }
    };

    if (id) {
      fetchLivro();
    }
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImagemChange = (e) => {
    setImagem(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validações
    if (formData.paginas && parseInt(formData.paginas, 10) < 1) {
      setError('O número de páginas não pode ser menor que 1.');
      return;
    }
    if (formData.ano_lancamento && parseInt(formData.ano_lancamento, 10) < 1) {
      setError('O ano de lançamento não pode ser menor que 1.');
      return;
    }

    if (!isOwner) {
      setError('Você não tem permissão para editar este livro.');
      return;
    }

    setLoading(true);
    
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key] !== undefined && formData[key] !== null) {
        data.append(key, formData[key]);
      }
    });
    
    if (imagem) {
      data.append('imagem', imagem);
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Você não está logado.');
      }

      const response = await axios.put(`http://localhost:4000/livros/${id}`, data, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('Livro atualizado com sucesso!');
      navigate(`/livro/${id}`); // Volta para a página do livro

    } catch (err) {
      console.error('Erro ao atualizar livro:', err);
      setError(err.response?.data?.message || err.message || 'Erro ao atualizar o livro.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(`/livro/${id}`);
  };

  if (carregandoLivro) {
    return (
      <div className={`min-h-screen flex justify-center items-center ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
          <p className={`mt-4 ${darkMode ? 'text-white' : 'text-gray-700'}`}>Carregando dados do livro...</p>
        </div>
      </div>
    );
  }

  if (error && !isOwner) {
    return (
      <div className={`min-h-screen flex justify-center items-center ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <div className="text-center max-w-md">
          <p className="text-red-500 text-lg mb-4">{error}</p>
          <button 
            onClick={() => navigate(-1)}
            className="bg-emerald-500 text-white px-6 py-2 rounded hover:bg-emerald-600 transition-colors"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}> 
      <Header />
      <main className="container mx-auto mt-10 px-4 pb-10">
        <div className={`max-w-2xl mx-auto p-8 rounded-lg shadow-md ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
          
          <div className="flex justify-between items-center mb-6">
            <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Editar Livro</h1>
            <button 
              onClick={handleCancel}
              className="bg-gray-500 text-white font-bold py-2 px-4 rounded-md hover:bg-gray-600 transition-colors duration-200"
            >
              Cancelar
            </button>
          </div>
          
          {error && <p className="text-red-500 bg-red-100 dark:bg-red-900 dark:text-red-200 p-3 rounded-md mb-4">{error}</p>}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Preview da imagem atual */}
            {imagemAtual && (
              <div className="mb-4">
                <p className={`font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Capa atual:</p>
                <img 
                  src={imagemAtual} 
                  alt="Capa atual" 
                  className="w-32 h-48 object-cover border rounded-md"
                />
              </div>
            )}
            
            {/* Input de nova imagem */}
            <div>
              <label htmlFor="imagem" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {imagemAtual ? 'Alterar capa do livro (opcional)' : 'Capa do livro (opcional)'}
              </label>
              <input 
                type="file" 
                name="imagem" 
                accept="image/png, image/jpeg, image/webp"
                onChange={handleImagemChange} 
                className={`text-sm rounded-lg border cursor-pointer ${darkMode ? 'text-gray-400 bg-gray-700 border-gray-600 placeholder-gray-400' : 'text-gray-900 bg-gray-50 border-gray-300'}
                            file:mr-4 file:py-2 file:px-4 file:rounded-l-lg file:border-0 file:font-semibold
                            ${darkMode ? 'file:bg-emerald-800 file:text-emerald-200 hover:file:bg-emerald-700' : 'file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100'}`}
              />
              {imagem && (
                <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">
                  Nova imagem selecionada: {imagem.name}
                </p>
              )}
            </div>

            {/* Campos do formulário */}
            {[
              { label: 'Título', name: 'titulo', type: 'text', required: true },
              { label: 'Autor', name: 'autor', type: 'text', required: true },
              { label: 'Nº de Páginas', name: 'paginas', type: 'number', min: 1 },
              { label: 'Ano de Lançamento', name: 'ano_lancamento', type: 'number', min: 1, placeholder: 'ano de lançamento da edição' },
              { label: 'País', name: 'Pais', type: 'text' },
              { label: 'Língua Materna', name: 'lingua_matris', type: 'text' },
              { label: 'Duração da Leitura', name: 'duracao_leitura', type: 'text', placeholder: 'rápida, média, lenta' },
              { label: 'Editora', name: 'editora', type: 'text' },
            ].map(field => (
              <div key={field.name}>
                <label htmlFor={field.name} className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{field.label}</label>
                <input 
                  type={field.type} 
                  name={field.name} 
                  value={formData[field.name] || ''}
                  onChange={handleChange} 
                  required={field.required}
                  min={field.min}
                  placeholder={field.placeholder || ''}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`} 
                />
              </div>
            ))}
            
            {/* Descrição do Livro */}
            <div>
              <label htmlFor="descricao_livro" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Descrição do Livro</label>
              <textarea 
                name="descricao_livro" 
                value={formData.descricao_livro || ''}
                onChange={handleChange} 
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`} 
                rows="4" 
              />
            </div>
            
            {/* Botões */}
            <div className="flex justify-between pt-4">
              <button 
                type="button"
                onClick={handleCancel}
                className="bg-gray-500 text-white font-bold py-2 px-6 rounded-md hover:bg-gray-600 transition-colors duration-200"
              >
                Cancelar
              </button>
              
              <button 
                type="submit" 
                disabled={loading || !isOwner}
                className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-md hover:bg-emerald-700 transition-colors duration-200 disabled:bg-emerald-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Salvando...' : 'Atualizar Livro'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default EditBookPage;