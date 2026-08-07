import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import client from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  const loadMe = useCallback(async () => {
    const token = localStorage.getItem('gymbuddy_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await client.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('gymbuddy_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
    client
      .get('/auth/status')
      .then(({ data }) => setGoogleEnabled(data.googleEnabled))
      .catch(() => setGoogleEnabled(false));
  }, [loadMe]);

  const login = async (email, password) => {
    const { data } = await client.post('/auth/login', { email, password });
    localStorage.setItem('gymbuddy_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const signup = async (name, email, password) => {
    const { data } = await client.post('/auth/signup', { name, email, password });
    localStorage.setItem('gymbuddy_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const loginWithToken = async (token) => {
    localStorage.setItem('gymbuddy_token', token);
    await loadMe();
  };

  const logout = () => {
    localStorage.removeItem('gymbuddy_token');
    setUser(null);
  };

  const updateUser = (partial) => setUser((u) => ({ ...u, ...partial }));

  return (
    <AuthContext.Provider
      value={{ user, loading, googleEnabled, login, signup, logout, loginWithToken, updateUser, refresh: loadMe }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
