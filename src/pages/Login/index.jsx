import React, { useState } from 'react';
import { login } from '../../utils/auth';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const { darkMode } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await login({ email, password });
      nav('/');
    } catch (error) {
      setErr(error.message || 'Erro no login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
      <div className={`w-full max-w-md p-8 border-2 rounded-xl shadow ${darkMode ? 'bg-gray-700 border-emerald-500' : 'bg-slate-50 border-emerald-500'} `}>
        <h2 className={`text-2xl font-semibold mb-6 ${darkMode ? 'text-emerald-500' : 'text-emerald-500'} `}>Entrar</h2>
        {err && <div className="mb-4 text-red-600">{err}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Senha</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2 bg-emerald-500 text-white rounded disabled:opacity-60">
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-4 text-sm">
          Não tem cadastro? <Link to="/signup" className="text-blue-600">Cadastre-se aqui</Link>
        </p>
      </div>
    </div>
  );
}
