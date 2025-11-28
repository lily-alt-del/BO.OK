// src/utils/auth.js (Versão Final e Corrigida)

const API = 'http://localhost:4000';

/**
 * Envia os dados de login para a API.
 */
export async function login({ email, password } ) {
  const res = await fetch(`${API}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: 'Erro de comunicação com o servidor.' }));
    throw new Error(errorData.message || 'Erro no login');
  }
  
  const data = await res.json();
  localStorage.setItem('token', data.token);
  return data;
}

/**
 * Envia os dados de cadastro para a API.
 */
export async function register({ name, email, password }) {
  // ... (sua função de registro, que já estava boa) ...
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

/**
 * Remove o token do localStorage.
 */
export function logout() {
  localStorage.removeItem('token');
}

/**
 * Pega o token salvo no localStorage.
 */
export function getToken() {
  return localStorage.getItem('token');
}

/**
 * Busca os dados do perfil do usuário na API (APENAS UMA VERSÃO DESTA FUNÇÃO).
 */
export async function getProfile() {
  console.log("UTILS/AUTH: Tentando buscar perfil...");
  const token = getToken();
  if (!token) {
    console.error("UTILS/AUTH: ERRO - Nenhum token encontrado no localStorage.");
    throw new Error('Nenhum token encontrado para buscar o perfil.');
  }
  
  console.log("UTILS/AUTH: Token encontrado. Enviando requisição para /api/profile.");
  
  const res = await fetch(`${API}/api/profile`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  console.log(`UTILS/AUTH: Resposta da API para /api/profile recebida com status: ${res.status}`);

  if (!res.ok) {
    const errorText = await res.text();
    console.error(`UTILS/AUTH: ERRO - A API retornou um erro ${res.status}. Resposta:`, errorText);
    throw new Error(`Falha na API de perfil. Status: ${res.status}.`);
  }
  
  const data = await res.json();
  console.log("UTILS/AUTH: Perfil decodificado com sucesso.", data);
  return data;
}
