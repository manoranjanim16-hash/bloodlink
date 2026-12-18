'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (localStorage.getItem('bloodlink-token')) {
      api('/me').then(data => setUser(data.user)).catch(() => {
        localStorage.removeItem('bloodlink-token');
      }).finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = async (credentials) => {
    const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
    localStorage.setItem('bloodlink-token', data.token);
    setUser(data.user);
    return data.user;
  };
  const register = async (details) => {
    const data = await api('/auth/register', { method: 'POST', body: JSON.stringify(details) });
    localStorage.setItem('bloodlink-token', data.token);
    setUser(data.user);
    return data.user;
  };
  const logout = () => {
    localStorage.removeItem('bloodlink-token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
