import { api } from "./client";
import { HealthEntry } from "./types";

export async function listHealthEntries(from?: string, to?: string) {
  const { data } = await api.get<{ entries: HealthEntry[] }>("/health-sync/entries", { params: { from, to } });
  return data.entries;
}

export interface ManualHealthEntryInput {
  date?: string;
  activeCalories?: number;
  workoutType?: string;
  durationMinutes?: number;
  steps?: number;
}

export async function addManualHealthEntry(input: ManualHealthEntryInput) {
  const { data } = await api.post<{ entry: HealthEntry }>("/health-sync/entries", input);
  return data.entry;
}
