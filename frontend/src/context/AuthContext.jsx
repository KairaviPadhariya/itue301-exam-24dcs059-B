import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const EMPTY = { user: null, token: null, role: null };

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(localStorage.getItem('auth')) || EMPTY; } catch { return EMPTY; }
  });

  const login = ({ token, user }) => {
    const next = { user, token, role: user.role };
    setAuth(next);
    localStorage.setItem('auth', JSON.stringify(next));
  };

  const logout = () => {
    setAuth(EMPTY);
    localStorage.removeItem('auth');
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
