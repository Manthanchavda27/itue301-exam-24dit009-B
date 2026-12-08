import { createContext, useContext, useMemo, useState } from 'react';
import api from '../api.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'medislot-auth';

function readSavedAuth() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved?.token && saved?.user ? saved : { token: null, user: null };
  } catch {
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readSavedAuth);

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    const nextAuth = { token: data.token, user: data.user };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    setAuth(nextAuth);
    return data.user;
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setAuth({ token: null, user: null });
  }

  const value = useMemo(() => ({
    user: auth.user,
    token: auth.token,
    role: auth.user?.role ?? null,
    login,
    logout,
  }), [auth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
