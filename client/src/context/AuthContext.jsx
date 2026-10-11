import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('classio_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('classio_token') || null;
  });

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('classio_user', JSON.stringify(userData));
    localStorage.setItem('classio_token', authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('classio_user');
    localStorage.removeItem('classio_token');
  };

  const isAuthenticated = Boolean(token && user);
  const isOwner = user?.role === 'Owner';
  const isCashier = user?.role === 'Cashier' || isOwner;
  const isKitchen = user?.role === 'Kitchen' || isOwner;
  const isCustomer = user?.role === 'Customer';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated,
        isOwner,
        isCashier,
        isKitchen,
        isCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
