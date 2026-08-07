import { api } from "./client";
import { HealthSyncEntry } from "../types";

export interface ApiKeySummary {
  id: string;
  label: string;
  createdAt: string;
  lastUsedAt?: string | null;
}

export async function listApiKeys() {
  const { data } = await api.get<{ keys: ApiKeySummary[] }>("/health/api-keys");
  return data.keys;
}

export async function createApiKey(label: string) {
  const { data } = await api.post<{ id: string; key: string; label: string; createdAt: string }>("/health/api-keys", { label });
  return data;
}

export async function revokeApiKey(id: string) {
  await api.delete(`/health/api-keys/${id}`);
}

export async function getHealthSummary() {
  const { data } = await api.get<{ totalActiveCalories: number; totalWorkouts: number; totalMinutes: number; entries: HealthSyncEntry[] }>(
    "/health/summary"
  );
  return data;
}
