// src/App.jsx (Versão Final para Home Pública)

import { Routes, Route, Navigate } from 'react-router-dom';
import { useTheme } from './context/ThemeContext';
import { useAuth } from './context/AuthContext';

// Importe suas páginas
import Home from './pages/Home';
import Login from './pages/Login/index.jsx'; 
import Cadastro from './pages/Cadastro/index.jsx';
import AddBookPage from './pages/AddBook/AddBookPage.jsx';
import Perfil from './pages/Perfil/index.jsx';
import Livro from './pages/Livro/index.jsx';

// --- Componente de Layout (O seu, está perfeito) ---
function Layout({ children }) {
  const { darkMode } = useTheme();
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-700' : 'bg-white'}`}> 
      {children}
    </div>
  );
}

// --- Componente de Rota Protegida (Para páginas que EXIGEM login) ---
const ProtectedRoute = ({ children }) => {
  const { profile, loading } = useAuth();
  if (loading) return <div>Carregando...</div>;
  if (!profile) return <Navigate to="/login" replace />;
  return children;
};

// --- Componente para Rotas Públicas (Login/Cadastro) ---
const PublicRoute = ({ children }) => {
  const { profile, loading } = useAuth();
  if (loading) return <div>Carregando...</div>;
  if (profile) return <Navigate to="/" replace />;
  return children;
};


// --- Componente App Principal com a Lógica Correta ---
export default function App() {
  return (
    <Layout>
      <Routes>
        {/* --- ROTA PÚBLICA PRINCIPAL --- */}
        {/* ✅ A Home é acessível por todos. O Header dentro dela decidirá o que mostrar. */}
        <Route path="/" element={<Home />} />
        <Route path="/livro" element={<Livro />}/>

        {/* --- ROTAS PÚBLICAS ESPECÍFICAS --- */}
        {/* Acessíveis apenas por usuários NÃO logados */}
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } 
        />
        <Route 
          path="/cadastro" 
          element={
            <PublicRoute>
              <Cadastro />
            </PublicRoute>
          } 
        />

        {/* --- ROTAS PROTEGIDAS --- */}
        {/* Acessíveis apenas por usuários LOGADOS */}
        <Route 
          path="/livros/add" 
          element={
            <ProtectedRoute>
              <AddBookPage />
            </ProtectedRoute>
          } 
        />
        
        {/* Rota de Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route
        path="/perfil"
        element={
          <ProtectedRoute>
            <Perfil />
          </ProtectedRoute>
        }/>

      </Routes>
    </Layout>
  );
}

