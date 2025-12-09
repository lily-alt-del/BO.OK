// src/App.jsx (Versão Final e Segura)
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';

// Importe TODAS as suas páginas
import Home from './pages/Home';
import Login from './pages/Login/index.jsx';
import Cadastro from './pages/Cadastro/index.jsx';
import Perfil from './pages/Perfil/index.jsx';
import EditarPerfil from './pages/EditarPerfil/EditarPerfil.jsx';
import AddBookPage from './pages/AddBook/AddBookPage.jsx';
import Livro from './pages/Livro/index.jsx';
import EditBookPage from './pages/EditBook/index.jsx';

// Componente de Layout Simples
function Layout({ children }) {
  const { darkMode } = useTheme();
  return <div className={`min-h-screen ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>{children}</div>;
}

// Componentes de Proteção de Rota
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Verificando autenticação...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Verificando autenticação...</div>;
  if (user) return <Navigate to="/" replace />;
  return children;
};

// Componente App Principal
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/livros/editar/:id" element={<ProtectedRoute><EditBookPage /></ProtectedRoute>} />
        <Route path="/livro/:id" element={<ProtectedRoute><Livro /></ProtectedRoute>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/cadastro" element={<PublicRoute><Cadastro /></PublicRoute>} />
        <Route path="/perfil" element={<ProtectedRoute><Perfil/></ProtectedRoute>} />
        <Route path="/perfil/editar" element={<ProtectedRoute><EditarPerfil /></ProtectedRoute>} />
        <Route path="/livros/add" element={<ProtectedRoute><AddBookPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
