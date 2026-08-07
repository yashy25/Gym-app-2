import { api } from "./client";
import { WorkoutLog } from "./types";

export async function listLogs(limit = 50) {
  const { data } = await api.get<{ logs: WorkoutLog[] }>("/logs", { params: { limit } });
  return data.logs;
}

export interface CreateLogInput {
  planId?: string;
  date?: string;
  durationMinutes?: number;
  caloriesBurned?: number;
  notes?: string;
  exercisesCompleted?: { name: string; sets?: number; reps?: string; weightKg?: number }[];
}

export async function createLog(input: CreateLogInput) {
  const { data } = await api.post<{ log: WorkoutLog }>("/logs", input);
  return data.log;
}

export async function deleteLog(id: string) {
  await api.delete(`/logs/${id}`);
}
