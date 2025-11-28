// src/context/AuthContext.js (Versão Final com useCallback)

import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import * as auth from '../utils/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ===========================================================
  //      A CORREÇÃO CRÍTICA ESTÁ AQUI
  // ===========================================================
  // Envolvemos a função fetchUser com useCallback para garantir que ela
  // não seja recriada desnecessariamente e sempre tenha a referência correta.
  const fetchUser = useCallback(async () => {
    const token = auth.getToken();
    if (token) {
      try {
        const data = await auth.getProfile();
  
        // 🔥 NORMALIZAÇÃO CRÍTICA — GARANTE CAMPOS CONSISTENTES
        const normalized = {
          ...data,
          avatarUrl: data.avatar_url || data.avatarUrl || null,
          coverUrl: data.cover_url || data.coverUrl || null,
          bio: data.bio || "",
          apfs: data.apfs || "",
          name: data.name || "",
        };
  
        setUser(normalized);
  
      } catch (error) {
        console.error("AuthContext: Falha ao buscar perfil.", error);
        auth.logout();
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  // O useEffect inicial agora chama a versão memorizada de fetchUser.
  useEffect(() => {
    fetchUser();
  }, [fetchUser]); // A dependência agora é a própria função.

  // A função de login agora também usa a versão memorizada.
  const handleLogin = async (credentials) => {
    await auth.login(credentials);
    await fetchUser(); // Chama a função memorizada para buscar os dados frescos.
  };

  const handleLogout = () => {
    auth.logout();
    setUser(null);
  };

  // O valor do contexto agora inclui a função fetchUser, que renomeamos para refreshUser
  // para clareza semântica nos componentes filhos.
  const value = {
    user,
    loading,
    login: handleLogin,
    logout: handleLogout,
    refreshUser: fetchUser, // A página EditarPerfil chamará a função memorizada.
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  return context;
}
