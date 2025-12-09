import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Roadmap from './pages/Roadmap';
import Trilhas from './pages/Trilhas';
import Conquistas from './pages/Conquistas';
import Dicionario from './pages/Dicionario';
import Comunidade from './pages/Comunidade';
import Perfil from './pages/Perfil';
import './App.css';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/roadmap" replace /> : <Login />}
      />
      <Route
        path="/"
        element={<Navigate to={user ? "/roadmap" : "/login"} replace />}
      />
      <Route
        path="/roadmap"
        element={
          <ProtectedRoute>
            <Header />
            <Roadmap />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trilhas"
        element={
          <ProtectedRoute>
            <Header />
            <Trilhas />
          </ProtectedRoute>
        }
      />
      <Route
        path="/conquistas"
        element={
          <ProtectedRoute>
            <Header />
            <Conquistas />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dicionario"
        element={
          <ProtectedRoute>
            <Header />
            <Dicionario />
          </ProtectedRoute>
        }
      />
      <Route
        path="/comunidade"
        element={
          <ProtectedRoute>
            <Header />
            <Comunidade />
          </ProtectedRoute>
        }
      />
      <Route
        path="/perfil"
        element={
          <ProtectedRoute>
            <Header />
            <Perfil />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;

