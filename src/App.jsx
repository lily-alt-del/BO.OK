import './App.css';
import { Routes, Route } from 'react-router-dom';
import Home from "./pages/Home.jsx"
import Login from './pages/Login.jsx';
import Cadastro from './pages/Cadastro.jsx';
import { useTheme } from './context/ThemeContext'; // Importa o hook useTheme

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

function App() {
  return (
    <Layout>
      <Routes>
            <Route path="/" element={<Home />}></Route>
            <Route path="/login" element={<Login />}></Route>
            <Route path="/cadastro" element={<Cadastro />}></Route>
      </Routes>
    </Layout>
  );
}

export default App;