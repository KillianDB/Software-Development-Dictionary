import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, loginUser, registerUser } from '../services/auth';
import { initDatabase } from '../db/database';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function initialize() {
      try {
        await initDatabase();
        // Verificar se há usuário salvo na sessão
        const savedUser = localStorage.getItem('current_user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error('Erro ao inicializar banco de dados:', error);
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, []);

  const login = async (email: string, password: string) => {
    const loggedUser = await loginUser(email, password);
    setUser(loggedUser);
    localStorage.setItem('current_user', JSON.stringify(loggedUser));
  };

  const register = async (email: string, password: string) => {
    const newUser = await registerUser(email, password);
    setUser(newUser);
    localStorage.setItem('current_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('current_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

