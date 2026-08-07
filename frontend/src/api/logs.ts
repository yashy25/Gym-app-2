import { api } from "./client";
import { GymCheckIn, WorkoutLog } from "../types";

export async function fetchCheckIns() {
  const { data } = await api.get<{ checkIns: GymCheckIn[] }>("/logs/checkins");
  return data.checkIns;
}

export async function addCheckIn(date: string, note?: string) {
  const { data } = await api.post<{ checkIn: GymCheckIn }>("/logs/checkins", { date, note });
  return data.checkIn;
}

export async function removeCheckIn(id: string) {
  await api.delete(`/logs/checkins/${id}`);
}

export async function fetchWorkoutLogs() {
  const { data } = await api.get<{ logs: WorkoutLog[] }>("/logs/workouts");
  return data.logs;
}

export interface WorkoutLogInput {
  date: string;
  planId?: string;
  durationMinutes?: number;
  caloriesBurned?: number;
  notes?: string;
  exercises?: { name: string; sets?: number; reps?: string; weightKg?: number }[];
}

export async function addWorkoutLog(input: WorkoutLogInput) {
  const { data } = await api.post<{ log: WorkoutLog }>("/logs/workouts", input);
  return data.log;
}

export async function removeWorkoutLog(id: string) {
  await api.delete(`/logs/workouts/${id}`);
}
