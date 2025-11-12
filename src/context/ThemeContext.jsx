import React, { createContext, useState, useContext } from 'react';

// 1. Criação do Contexto
const ThemeContext = createContext();

// Hook customizado para facilitar o uso do contexto
export const useTheme = () => {
  return useContext(ThemeContext);
};

// 2. Criação do Provedor do Contexto
export const ThemeProvider = ({ children }) => {
  // O estado do tema é centralizado aqui
  const [darkMode, setDarkMode] = useState(false);

  // Função para alternar o tema
  const toggleDarkMode = () => {
    setDarkMode(prevMode => !prevMode);
  };

  // O valor que será fornecido para os componentes consumidores
  const value = {
    darkMode,
    toggleDarkMode,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Exportamos o provedor e o hook para uso nos componentes
export default ThemeContext;