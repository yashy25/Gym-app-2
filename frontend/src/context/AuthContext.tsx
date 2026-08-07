import { createContext, ReactNode, useContext, useEffect, useState, useCallback } from "react";
import { TOKEN_STORAGE_KEY } from "../api/client";
import { fetchMe, login as apiLogin, loginWithApple, loginWithGoogle, signup as apiSignup } from "../api/auth";
import { User } from "../api/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  appleLogin: (idToken: string, name?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    fetchMe()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_STORAGE_KEY))
      .finally(() => setLoading(false));
  }, []);

  const applyAuth = (token: string, user: User) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(user);
  };

  const login = useCallback(async (email: string, password: string) => {
    const { token, user } = await apiLogin(email, password);
    applyAuth(token, user);
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const { token, user } = await apiSignup(name, email, password);
    applyAuth(token, user);
  }, []);

  const googleLogin = useCallback(async (idToken: string) => {
    const { token, user } = await loginWithGoogle(idToken);
    applyAuth(token, user);
  }, []);

  const appleLogin = useCallback(async (idToken: string, name?: string) => {
    const { token, user } = await loginWithApple(idToken, name);
    applyAuth(token, user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const fresh = await fetchMe();
    setUser(fresh);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, googleLogin, appleLogin, logout, refreshUser, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
