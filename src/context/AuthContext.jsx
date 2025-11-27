import React, { createContext, useState, useEffect, useContext } from 'react';
import * as auth from '../utils/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // PADRONIZADO: Usando 'user' e 'setUser'
  const [user, setUser] = useState(null); 
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    const token = auth.getToken();
    if (token) {
      try {
        const userData = await auth.getProfile();
        setUser(userData); // Usa a função correta
      } catch (error) {
        console.error("Falha ao buscar usuário, limpando token.", error);
        auth.logout();
        setUser(null); // Usa a função correta
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleLogin = async (credentials) => {
    await auth.login(credentials);
    await fetchUser();
  };

  const handleLogout = () => {
    auth.logout();
    setUser(null);
  };

  const refreshUser = async () => {
    setLoading(true);
    await fetchUser();
  };

  // PADRONIZADO: Expondo 'user'
  const value = {
    user, 
    loading,
    login: handleLogin,
    register: auth.register,
    logout: handleLogout,
    refreshUser,
  };

  // Não renderiza a aplicação enquanto o estado inicial de auth não for resolvido
  if (loading) {
    return <div>Carregando aplicação...</div>;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
