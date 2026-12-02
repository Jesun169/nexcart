import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('nexcart_token') || null);
  const [loading, setLoading] = useState(true);

  // Quick preset accounts for convenience
  const demoAccounts = {
    customer: {
      email: 'customer@gmail.com',
      password: 'customer123password',
      name: 'Sarah Rahman',
      role: 'customer'
    },
    seller: {
      email: 'seller@technova.com',
      password: 'seller123password',
      name: 'TechNova Store',
      role: 'seller'
    },
    admin: {
      email: 'admin@nexcart.com',
      password: 'admin123password',
      name: 'Platform Administrator',
      role: 'admin'
    }
  };

  useEffect(() => {
    if (token) {
      api.getProfile()
        .then(res => {
          if (res.success && res.data) {
            setUser(res.data);
          } else {
            setUser(null);
            setToken(null);
            localStorage.removeItem('nexcart_token');
          }
        })
        .catch(() => {
          // If server restarted or token expired
          setUser(null);
          setToken(null);
          localStorage.removeItem('nexcart_token');
        })
        .finally(() => setLoading(false));
    } else {
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await api.login(email, password);
      if (res.success && res.data) {
        setToken(res.data.token);
        localStorage.setItem('nexcart_token', res.data.token);
        setUser(res.data.user);
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.message || 'Login failed' };
    } catch (err) {
      return { success: false, message: 'Server connection failed' };
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.register(userData);
      if (res.success && res.data) {
        setToken(res.data.token);
        localStorage.setItem('nexcart_token', res.data.token);
        setUser(res.data.user);
        return { success: true, user: res.data.user, message: res.message };
      }
      return { success: false, message: res.message || 'Registration failed' };
    } catch (err) {
      return { success: false, message: 'Server connection failed' };
    }
  };

  const loginDemo = async (roleKey) => {
    const demo = demoAccounts[roleKey] || demoAccounts.customer;
    const res = await login(demo.email, demo.password);
    return res;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('nexcart_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, loginDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
