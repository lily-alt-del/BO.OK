import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Head';
import { useTheme } from '../../context/ThemeContext'; 

function AddBookPage() {
  const navigate = useNavigate();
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
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false); // Estado de loading para o botão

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

    // =================================================================
    //      VALIDAÇÃO ANTES DO ENVIO
    // =================================================================
    if (formData.paginas && parseInt(formData.paginas, 10) < 1) {
      setError('O número de páginas não pode ser menor que 1.');
      return;
    }
    if (formData.ano_lancamento && parseInt(formData.ano_lancamento, 10) < 1) {
      setError('O ano de lançamento não pode ser menor que 1.');
      return;
    }
    // =================================================================

    setLoading(true);
    
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      data.append(key, formData[key]);
    });
    if (imagem) {
      data.append('imagem', imagem);
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Você não está logado. Por favor, faça o login para adicionar um livro.');
      }
  
      const response = await fetch('http://localhost:4000/livros/add', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: data,
      } );
  
      if (!response.ok) {
        // Tenta pegar uma mensagem de erro mais específica do backend
        const errorData = await response.json().catch(() => ({ message: 'Ocorreu um erro no servidor.' }));
        throw new Error(errorData.message || 'Falha ao adicionar o livro.');
      }
  
      navigate('/perfil');
  
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false); // Garante que o loading termine mesmo se der erro
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}> 
      <Header />
      <main className="container mx-auto mt-10 px-4 pb-10">
        <div className={`max-w-2xl mx-auto p-8 rounded-lg shadow-md ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
          
          <h1 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Adicionar Novo Livro</h1>
          
          {error && <p className="text-red-500 bg-red-100 p-3 rounded-md mb-4">{error}</p>}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Input de Imagem */}
            <div>
              <label htmlFor="imagem" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Capa do Livro</label>
              <input 
                type="file" 
                name="imagem" 
                accept="image/png, image/jpeg, image/webp"
                onChange={handleImagemChange} 
                className={`text-sm rounded-lg border cursor-pointer ${darkMode ? 'text-gray-400 bg-gray-700 border-gray-600 placeholder-gray-400' : 'text-gray-900 bg-gray-50 border-gray-300'}
                            file:mr-4 file:py-2 file:px-4 file:rounded-l-lg file:border-0 file:font-semibold
                            ${darkMode ? 'file:bg-emerald-800 file:text-emerald-200 hover:file:bg-emerald-700' : 'file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100'}`}
              />
            </div>

            {/* Mapeamento dos campos de texto */}
            {[
              { label: 'Título', name: 'titulo', type: 'text', required: true },
              { label: 'Autor', name: 'autor', type: 'text', required: true },
              // =================================================================
              //      MELHORIA: Adicionado 'min="1"' aos campos numéricos
              // =================================================================
              { label: 'Nº de Páginas', name: 'paginas', type: 'number', min: 1 },
              { label: 'Ano de Lançamento', name: 'ano_lancamento', type: 'number', min: 1 , placeholder: 'ano de lançamento da edição' },
              // =================================================================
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
                  value={formData[field.name]} 
                  onChange={handleChange} 
                  required={field.required}
                  min={field.min} // Adiciona o atributo 'min' ao input
                  placeholder={field.placeholder || ''}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`} 
                />
              </div>
            ))}
            
            {/* Descrição do Livro (Textarea) */}
            <div>
              <label htmlFor="descricao_livro" className={`block font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Descrição do Livro</label>
              <textarea 
                name="descricao_livro" 
                value={formData.descricao_livro} 
                onChange={handleChange} 
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`} 
                rows="4" 
              />
            </div>
            
            {/* Botão de Salvar */}
            <div className="text-right pt-4">
              <button 
                type="submit" 
                disabled={loading}
                className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-md hover:bg-emerald-700 transition-colors duration-200 disabled:bg-emerald-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Salvando...' : 'Salvar Livro'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default AddBookPage;
