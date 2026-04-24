import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { http } from '../api/http.js';
import { clearSession, getSession, saveSession } from './authStorage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(() => getSession());
  const [status, setStatus] = useState(session?.token ? 'checking' : 'guest');

  useEffect(() => {
    let ignore = false;

    async function verifySession() {
      if (!session?.token) {
        setStatus('guest');
        return;
      }

      try {
        const response = await http.get('/auth/me');
        if (!ignore) {
          const nextSession = { ...session, user: response.data.data };
          saveSession(nextSession);
          setSessionState(nextSession);
          setStatus('authenticated');
        }
      } catch {
        if (!ignore) {
          clearSession();
          setSessionState(null);
          setStatus('guest');
        }
      }
    }

    verifySession();

    return () => {
      ignore = true;
    };
  }, []);

  async function login(credentials) {
    const response = await http.post('/auth/login', credentials);
    const nextSession = response.data.data;
    saveSession(nextSession);
    setSessionState(nextSession);
    setStatus('authenticated');
    return nextSession.user;
  }

  async function refreshUser() {
    const response = await http.get('/auth/me');
    const nextSession = { ...getSession(), user: response.data.data };
    saveSession(nextSession);
    setSessionState(nextSession);
    setStatus('authenticated');
    return nextSession.user;
  }

  function logout() {
    clearSession();
    setSessionState(null);
    setStatus('guest');
  }

  const value = useMemo(() => ({
    user: session?.user || null,
    token: session?.token || '',
    status,
    isAuthenticated: Boolean(session?.token),
    login,
    refreshUser,
    logout
  }), [session, status]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
