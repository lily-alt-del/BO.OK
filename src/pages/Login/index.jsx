// src/pages/Perfil/index.jsx

import React, { useState } from 'react';
import '../Login/Login.css';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';


// ===========================================================
// COMPONENTE DAS ABAS
// ===========================================================
export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);
    const nav = useNavigate();
    const { darkMode } = useTheme();
    
    // ✅ 2. Pega a função 'login' do contexto
    const { login } = useAuth(); 
  
    const handleSubmit = async (e) => {
      e.preventDefault();
      setErr('');
      setLoading(true);
      try {
        // ✅ 3. Usa a função 'login' do contexto
        await login({ email, password }); 
        nav('/'); // Navega para a home em caso de sucesso
      } catch (error) {
        setErr(error.message || 'Erro no login');
      } finally {
        setLoading(false);
      }
    };
  
    return (
      // Seu JSX e estilo estão ótimos, vamos mantê-los!
      <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <div className={`w-full max-w-md p-8 border-2 rounded-xl shadow ${darkMode ? 'bg-gray-700 border-emerald-700' : 'bg-slate-50 border-emerald-500'} `}>
          <h2 className={`text-2xl font-bold mb-6 text-center ${darkMode ? 'text-emerald-300' : 'text-gray-800'} `}>Entrar</h2>
          
          {err && <div className="mb-4 text-center text-red-500 bg-red-100 p-2 rounded-md">{err}</div>}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email</label>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={e => setEmail(e.target.value)}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : 'border-gray-300'}`} 
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Senha</label>
              <input 
                type="password" 
                required 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : 'border-gray-300'}`} 
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-2 bg-emerald-600 text-white font-semibold rounded-md hover:bg-emerald-700 disabled:bg-emerald-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
  
          <p className={`mt-6 text-sm text-center ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Não tem uma conta? <Link to="/cadastro" className="font-medium text-emerald-500 hover:underline">Cadastre-se</Link>
          </p>
        </div>
      </div>
    );
  }
