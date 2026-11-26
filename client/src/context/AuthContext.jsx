// Keeps track of who is logged in and shares it with every component.
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(!!localStorage.getItem('token'));

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  useEffect(() => {
    // On page load, check a saved token with the server
    if (localStorage.getItem('token')) {
      api('/auth/me').then((d) => setUser(d.user)).catch(logout).finally(() => setChecking(false));
    }
    // Any 401 from the API (expired token) logs the user out
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, []);

  // mode is 'login' or 'register'
  async function authenticate(mode, fields) {
    const { token, user } = await api(`/auth/${mode}`, { method: 'POST', body: fields });
    localStorage.setItem('token', token);
    setUser(user);
  }

  return (
    <AuthContext.Provider value={{ user, checking, isAdmin: user?.role === 'admin', authenticate, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
