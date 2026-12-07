import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthorAuthContext = createContext(null);

export const AuthorAuthProvider = ({ children }) => {
  const [author, setAuthor] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAuthor = useCallback(async () => {
    try {
      const res = await api.get('/authors/auth/me');
      setAuthor(res.data.author);
    } catch (err) {
      setAuthor(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAuthor();
  }, [loadAuthor]);

  const login = async (email, password) => {
    const res = await api.post('/authors/auth/login', { email, password });
    setAuthor(res.data.author);
    return res.data;
  };

  const logout = async () => {
    await api.post('/authors/auth/logout');
    setAuthor(null);
  };

  return (
    <AuthorAuthContext.Provider value={{ author, loading, login, logout }}>
      {children}
    </AuthorAuthContext.Provider>
  );
};

export const useAuthorAuth = () => {
  const context = useContext(AuthorAuthContext);
  if (!context) {
    throw new Error('useAuthorAuth must be used within AuthorAuthProvider');
  }
  return context;
};
