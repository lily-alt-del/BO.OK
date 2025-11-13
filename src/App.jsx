import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login/index.jsx'; 
import Cadastro from './pages/Cadastro/index.jsx';
import { getToken } from './utils/auth';
import { useTheme } from './context/ThemeContext'; // Importa o hook useTheme
const db = require('./db/connection');

db
    .authenticate()

    .then(() => {
        console.log("Conectou ao banco com sucesso!");
    })
    .catch(err => {
        console.log("Ocorreu um erro ao conectar.", err);
    });

// Componente de Layout para aplicar o tema de fundo global
// Este componente envolve as rotas e aplica a classe de fundo
function Layout({ children }) {
  // Obtém o estado do tema do contexto
  const { darkMode } = useTheme();
  
  // Aplica a classe de fundo ao container principal da aplicação
  // Certifique-se de que 'min-h-screen' ou similar esteja no seu CSS global

  // className={`min-h-screen ${darkMode ? 'bg-gray-700' : 'bg-white'}`} - (adicionar essa linha ao div abaixo para testar o tema escuro global)
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-700' : 'bg-white'}`}> 
      {children}
    </div>
  );
}

export default function App() {
  
  const isAuthenticated = () => {
    return !!getToken();
  };

  const ProtectedRoute = ({ element: Element }) => {
    return isAuthenticated() ? <Element /> : <Navigate to="/login" replace />;
  };

  return (
    <Layout>
      <Routes>
  
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
        
      </Routes>
    </Layout>
  );
}

