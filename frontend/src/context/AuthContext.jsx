import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    let resolved = false;
    try {
      const res = await api.get('/admin/auth/me');
      setUser(res.data.admin);
      setUserType('admin');
      resolved = true;
    } catch (err) {
      // fall through to author check
    }
    if (!resolved) {
      try {
        const res = await api.get('/authors/auth/me');
        setUser(res.data.author);
        setUserType('author');
      } catch (err2) {
        setUser(null);
        setUserType(null);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password, isAuthor = false) => {
    if (isAuthor) {
      const res = await api.post('/authors/auth/login', { email, password });
      setUser(res.data.author);
      setUserType('author');
      return res.data;
    }
    const res = await api.post('/admin/auth/login', { email, password });
    setUser(res.data.admin);
    setUserType('admin');
    return res.data;
  };

  const logout = async () => {
    try {
      if (userType === 'author') {
        await api.post('/authors/auth/logout');
      } else {
        await api.post('/admin/auth/logout');
      }
    } catch (err) {
      // ignore logout errors
    }
    setUser(null);
    setUserType(null);
  };

  const updateUser = (updatedUser) => {
    setUser((current) => ({ ...current, ...updatedUser }));
  };

  return (
    <AuthContext.Provider value={{ user, userType, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
