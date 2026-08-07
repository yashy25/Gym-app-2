import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { fetchMe, login as apiLogin, signup as apiSignup, loginWithGoogle as apiLoginWithGoogle } from "../api/auth";
import { clearToken, getToken, setToken } from "../api/client";
import { User } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    fetchMe()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      async login(email, password) {
        const result = await apiLogin(email, password);
        setToken(result.token);
        setUser(result.user);
      },
      async signup(name, email, password) {
        const result = await apiSignup(name, email, password);
        setToken(result.token);
        setUser(result.user);
      },
      async loginWithGoogle(idToken) {
        const result = await apiLoginWithGoogle(idToken);
        setToken(result.token);
        setUser(result.user);
      },
      logout() {
        clearToken();
        setUser(null);
      },
      setUser,
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
