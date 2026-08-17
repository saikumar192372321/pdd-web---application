import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('vsn_token');
    const savedUser = localStorage.getItem('vsn_user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('vsn_token');
        localStorage.removeItem('vsn_user');
      }
    }
    setIsLoading(false);
  }, []);

  const saveSession = (token: string, userData: User) => {
    localStorage.setItem('vsn_token', token);
    localStorage.setItem('vsn_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = useCallback(async (email: string, password: string) => {
    const response = await authAPI.login({ email, password });
    const { token, ...userData } = response.data.data;
    saveSession(token, userData);
    toast.success(`Welcome back, ${userData.name}!`);
  }, []);

  const adminLogin = useCallback(async (email: string, password: string) => {
    const response = await authAPI.adminLogin({ email, password });
    const { token, ...userData } = response.data.data;
    saveSession(token, userData);
    toast.success(`Welcome back, ${userData.name}!`);
  }, []);

  const register = useCallback(async (data: { name: string; email: string; phone: string; password: string }) => {
    const response = await authAPI.register(data);
    const { token, ...userData } = response.data.data;
    saveSession(token, userData);
    toast.success('Account created successfully! Welcome to VSN Traders!');
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('vsn_token');
    localStorage.removeItem('vsn_user');
    setUser(null);
    toast.success('Logged out successfully');
  }, []);

  const updateUser = useCallback((data: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...data };
      localStorage.setItem('vsn_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        login,
        adminLogin,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
