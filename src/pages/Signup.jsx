// src/pages/Signup.jsx
import React, { useState } from 'react';
import { register } from '../utils/auth';
import { Link, useNavigate } from 'react-router-dom';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    if (password.length < 6) return setErr('Senha deve ter ao menos 6 caracteres.');
    setLoading(true);
    try {
      await register({ name, email, password });
      nav('/');
    } catch (error) {
      setErr(error.message || 'Erro no cadastro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow">
        <h2 className="text-2xl font-semibold mb-6">Criar conta</h2>
        {err && <div className="mb-4 text-red-600">{err}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nome</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Senha</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2 bg-emerald-500 text-white rounded disabled:opacity-60">
            {loading ? 'Criando...' : 'Criar conta'}
          </button>
        </form>

        <p className="mt-4 text-sm">
          Já tem uma conta? <Link to="/login" className="text-blue-600">Faça login</Link>
        </p>
      </div>
    </div>
  );
}
