// src/utils/auth.js
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function login({ email, password }) {
  const res = await fetch(`${API}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Erro no login');
  localStorage.setItem('token', data.token);
  return data;
}

export async function register({ name, email, password }) {
  const res = await fetch(`${API}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Erro no cadastro');
  localStorage.setItem('token', data.token);
  return data;
}

export function logout() {
  localStorage.removeItem('token');
}

export function getToken() {
  return localStorage.getItem('token');
}

export async function getProfile() {
  const token = getToken();
  const res = await fetch(`${API}/api/profile`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Não autorizado');
  return res.json();
}
