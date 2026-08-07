import { api, setTokens, clearTokens, getRefreshToken } from "./client";
import { User } from "../types";

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export async function signup(name: string, email: string, password: string) {
  const { data } = await api.post<AuthResponse>("/auth/signup", { name, email, password });
  setTokens(data.accessToken, data.refreshToken);
  return data.user;
}

export async function login(email: string, password: string) {
  const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
  setTokens(data.accessToken, data.refreshToken);
  return data.user;
}

export async function loginWithGoogle(idToken: string) {
  const { data } = await api.post<AuthResponse>("/auth/google", { idToken });
  setTokens(data.accessToken, data.refreshToken);
  return data.user;
}

export async function loginWithApple(identityToken: string, fullName?: string) {
  const { data } = await api.post<AuthResponse>("/auth/apple", { identityToken, fullName });
  setTokens(data.accessToken, data.refreshToken);
  return data.user;
}

export async function logout() {
  const refreshToken = getRefreshToken();
  if (refreshToken) {
    await api.post("/auth/logout", { refreshToken }).catch(() => undefined);
  }
  clearTokens();
}

export async function fetchMe() {
  const { data } = await api.get<{ user: User }>("/users/me");
  return data.user;
}
