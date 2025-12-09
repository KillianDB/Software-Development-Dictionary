import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Trophy, GraduationCap, User, Home, MessageCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import './Header.css';

export default function Header() {
  const location = useLocation();
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="app-header">
      <div className="header-container">
        <Link to="/roadmap" className="logo-link">
          <div className="logo">
            <BookOpen size={32} />
            <div className="logo-text">
              <h1>Roadmap Dev</h1>
              <p>Seu caminho de aprendizado</p>
            </div>
          </div>
        </Link>

        <nav className="header-nav">
          <Link 
            to="/roadmap" 
            className={`nav-link ${isActive('/roadmap') ? 'active' : ''}`}
          >
            <Home size={20} />
            <span>Início</span>
          </Link>
          <Link 
            to="/trilhas" 
            className={`nav-link ${isActive('/trilhas') ? 'active' : ''}`}
          >
            <GraduationCap size={20} />
            <span>Trilhas</span>
          </Link>
          <Link 
            to="/conquistas" 
            className={`nav-link ${isActive('/conquistas') ? 'active' : ''}`}
          >
            <Trophy size={20} />
            <span>Conquistas</span>
          </Link>
          <Link 
            to="/dicionario" 
            className={`nav-link ${isActive('/dicionario') ? 'active' : ''}`}
          >
            <BookOpen size={20} />
            <span>Dicionário</span>
          </Link>
          <Link 
            to="/comunidade" 
            className={`nav-link ${isActive('/comunidade') ? 'active' : ''}`}
          >
            <MessageCircle size={20} />
            <span>Comunidade</span>
          </Link>
          <Link 
            to="/perfil" 
            className={`nav-link ${isActive('/perfil') ? 'active' : ''}`}
          >
            <User size={20} />
            <span>Perfil</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

