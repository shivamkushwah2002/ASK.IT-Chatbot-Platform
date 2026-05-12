import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ask_it_token'));
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('ask_it_email'));

  const login = useCallback((accessToken, email = null) => {
    localStorage.setItem('ask_it_token', accessToken);
    if (email) localStorage.setItem('ask_it_email', email);
    setToken(accessToken);
    setUserEmail(email);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('ask_it_token');
    localStorage.removeItem('ask_it_email');
    setToken(null);
    setUserEmail(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, userEmail, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
