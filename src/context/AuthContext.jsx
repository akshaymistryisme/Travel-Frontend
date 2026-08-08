import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('travel_token') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      const data = await api.get('/auth/me');
      if (data.success) {
        setUser(data.user);
      } else {
        logout();
      }
    } catch (err) {
      console.error('Failed to fetch user:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const loginWithPassword = async (phone, password) => {
    const data = await api.post('/auth/login', { phone, password });
    if (data.success) {
      localStorage.setItem('travel_token', data.token);
      setToken(data.token);
      setUser(data.user);
      return data;
    }
  };

  const sendOtp = async (phone) => {
    return await api.post('/auth/send-otp', { phone });
  };

  const verifyOtp = async (phone, otp, name) => {
    const data = await api.post('/auth/verify-otp', { phone, otp, name });
    if (data.success) {
      localStorage.setItem('travel_token', data.token);
      setToken(data.token);
      setUser(data.user);
      return data;
    }
  };

  const logout = () => {
    localStorage.removeItem('travel_token');
    setToken('');
    setUser(null);
  };

  const isAdmin = user && ['admin', 'operator', 'booking_staff'].includes(user.role);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAdmin,
        loginWithPassword,
        sendOtp,
        verifyOtp,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
