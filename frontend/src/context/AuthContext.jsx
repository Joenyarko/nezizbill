// frontend/src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('neziz_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('neziz_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifyAuth() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.getMe();
        if (res.success && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem('neziz_user', JSON.stringify(res.data.user));
        } else {
          setUser(null);
          setToken(null);
        }
      } catch (err) {
        if (err.status === 401) {
          setUser(null);
          setToken(null);
          localStorage.removeItem('neziz_token');
          localStorage.removeItem('neziz_user');
        } else {
          console.warn('Auth validation network issue:', err.message);
        }
      } finally {
        setLoading(false);
      }
    }
    verifyAuth();

    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('neziz:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('neziz:unauthorized', handleUnauthorized);
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await api.login({ email, password });
      if (res.success && res.data.token) {
        setToken(res.data.token);
        setUser(res.data.user);
        localStorage.setItem('neziz_token', res.data.token);
        localStorage.setItem('neziz_user', JSON.stringify(res.data.user));
        return { success: true, data: res.data };
      }
      return { success: false, message: res.message || 'Login failed' };
    } catch (err) {
      return { success: false, message: err.message || 'Login failed' };
    }
  };

  const register = async (formData) => {
    try {
      const res = await api.register(formData);
      if (res.success && res.data.token) {
        setToken(res.data.token);
        setUser(res.data.user);
        localStorage.setItem('neziz_token', res.data.token);
        localStorage.setItem('neziz_user', JSON.stringify(res.data.user));
        return { success: true, data: res.data };
      }
      return { success: false, message: res.message || 'Registration failed' };
    } catch (err) {
      return { success: false, message: err.message || 'Registration failed' };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('neziz_token');
    localStorage.removeItem('neziz_user');
    localStorage.removeItem('neziz_active_business_id');
    localStorage.removeItem('neziz_active_business');
    localStorage.removeItem('neziz_businesses');
    localStorage.removeItem('neziz_invoices');
    localStorage.removeItem('neziz_clients');
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
