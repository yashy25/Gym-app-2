import { api } from "./client";
import { User } from "./types";

export interface ProfileUpdate {
  name?: string;
  age?: number;
  sex?: string;
  weightKg?: number;
  heightCm?: number;
  goal?: string;
  activityLevel?: string;
  experienceLevel?: string;
  equipment?: string;
  daysPerWeek?: number;
}

export async function updateProfile(update: ProfileUpdate) {
  const { data } = await api.patch<{ user: User }>("/users/me", update);
  return data.user;
}

export async function searchUsers(query: string) {
  const { data } = await api.get<{ users: User[] }>("/users/search", { params: { q: query } });
  return data.users;
}

export async function getHealthSyncToken() {
  const { data } = await api.get<{ healthSyncToken: string }>("/users/me/health-sync-token");
  return data.healthSyncToken;
}

export async function rotateHealthSyncToken() {
  const { data } = await api.post<{ healthSyncToken: string }>("/users/me/health-sync-token/rotate");
  return data.healthSyncToken;
}
