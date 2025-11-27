import { Routes, Route, Navigate } from 'react-router-dom';
import { useTheme } from './context/ThemeContext';
import { useAuth } from './context/AuthContext';

// Importe suas páginas
import Home from './pages/Home';
import Login from './pages/Login/index.jsx'; 
import Cadastro from './pages/Cadastro/index.jsx';
import AddBookPage from './pages/AddBook/AddBookPage.jsx';
import Perfil from './pages/Perfil/index.jsx';
// ===========================================================
//      1. IMPORTE A NOVA PÁGINA DE EDIÇÃO DE PERFIL
// ===========================================================
import EditarPerfil from './pages/editarperfil/EditarPerfil.jsx'; // Ajuste o caminho se necessário


// --- Componente de Layout ---
function Layout({ children }) {
  const { darkMode } = useTheme();
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-700' : 'bg-white'}`}> 
      {children}
    </div>
  );
}

// --- Componente de Rota Protegida ---
// CORREÇÃO: Use 'user' em vez de 'profile' para consistência com o AuthContext
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth(); // CORRETO
  if (loading) return <div>Carregando...</div>;
  if (!user) return <Navigate to="/login" replace />; // CORRETO
  return children;
};

// --- Componente para Rotas Públicas ---
// CORREÇÃO: Use 'user' em vez de 'profile' para consistência com o AuthContext
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth(); // CORRETO
  if (loading) return <div>Carregando...</div>;
  if (user) return <Navigate to="/" replace />; // CORRETO
  return children;
};

// --- Componente App Principal com a Lógica Correta ---
export default function App() {
  return (
    <Layout>
      <Routes>
        {/* --- ROTA PÚBLICA PRINCIPAL --- */}
        <Route path="/" element={<Home />} />

        {/* --- ROTAS PÚBLICAS ESPECÍFICAS (NÃO LOGADOS) --- */}
        <Route 
          path="/login" 
          element={<PublicRoute><Login /></PublicRoute>} 
        />
        <Route 
          path="/cadastro" 
          element={<PublicRoute><Cadastro /></PublicRoute>} 
        />

        {/* --- ROTAS PROTEGIDAS (LOGADOS) --- */}
        <Route 
          path="/livros/add" 
          element={<ProtectedRoute><AddBookPage /></ProtectedRoute>} 
        />
        <Route
          path="/perfil"
          element={<ProtectedRoute><Perfil /></ProtectedRoute>}
        />
        
        {/* ===========================================================
              2. ADICIONE A NOVA ROTA PROTEGIDA AQUI
           =========================================================== */}
        <Route
          path="/perfil/editar"
          element={<ProtectedRoute><EditarPerfil /></ProtectedRoute>}
        />
        {/* =========================================================== */}

        {/* Rota de Fallback (qualquer outra URL redireciona para a home) */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </Layout>
  );
}
