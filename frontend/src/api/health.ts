import { api } from "./client";
import { HealthSync } from "../types";

export async function connectAppleHealth() {
  const { data } = await api.post<{ appleHealthConnected: boolean }>("/apple-health/connect");
  return data.appleHealthConnected;
}

export async function disconnectAppleHealth() {
  const { data } = await api.post<{ appleHealthConnected: boolean }>("/apple-health/disconnect");
  return data.appleHealthConnected;
}

export async function syncAppleHealth(payload: {
  date: string;
  caloriesBurned?: number;
  activeMinutes?: number;
  steps?: number;
}) {
  const { data } = await api.post<{ sync: HealthSync }>("/apple-health/sync", payload);
  return data.sync;
}

export async function fetchHealthSyncs(from?: string, to?: string) {
  const { data } = await api.get<{ syncs: HealthSync[] }>("/apple-health", {
    params: { from, to },
  });
  return data.syncs;
}
