import { api } from "./client";
import { User } from "../types";

export async function signup(name: string, email: string, password: string) {
  const { data } = await api.post<{ token: string; user: User }>("/auth/signup", {
    name,
    email,
    password,
  });
  return data;
}

export async function login(email: string, password: string) {
  const { data } = await api.post<{ token: string; user: User }>("/auth/login", {
    email,
    password,
  });
  return data;
}

export async function loginWithGoogle(idToken: string) {
  const { data } = await api.post<{ token: string; user: User }>("/auth/google", { idToken });
  return data;
}

export async function fetchMe() {
  const { data } = await api.get<{ user: User }>("/auth/me");
  return data.user;
}

export async function updateProfile(payload: Partial<User>) {
  const { data } = await api.put<{ user: User }>("/users/me", payload);
  return data.user;
}
