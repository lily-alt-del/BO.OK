// src/context/ThemeContext.js (Versão Final e Corrigida)

import React, { createContext, useState, useContext, useMemo } from 'react';

// 1. Cria o Contexto
const ThemeContext = createContext(null);

// 2. Cria o Provedor do Contexto (o componente que gerencia o estado)
export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);

  // Função para alternar o tema
  const toggleDarkMode = () => {
    setDarkMode(prevMode => !prevMode);
  };

  // 3. Otimização com useMemo:
  // Isso garante que o objeto 'value' só seja recriado se 'darkMode' mudar.
  // É uma boa prática para evitar re-renderizações desnecessárias nos componentes filhos.
  const value = useMemo(
    () => ({
      darkMode,
      toggleDarkMode,
    }),
    [darkMode]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// 4. Cria um Hook customizado para facilitar o uso do contexto
// Esta é a única forma que os outros componentes usarão para acessar o tema.
export function useTheme() {
  const context = useContext(ThemeContext);
  
  // Garante que o hook só seja usado dentro de um ThemeProvider
  if (!context) {
    throw new Error('useTheme deve ser usado dentro de um ThemeProvider');
  }
  
  return context;
}
