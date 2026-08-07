import { api } from "./client";
import { CheckIn } from "../types";

export async function listCheckIns() {
  const { data } = await api.get<{ checkIns: CheckIn[] }>("/check-ins");
  return data.checkIns;
}

export async function getCheckInStats() {
  const { data } = await api.get<{ currentStreak: number; totalCheckIns: number; last30Days: number }>("/check-ins/stats");
  return data;
}

export async function createCheckIn(input: { date?: string; durationMinutes?: number; caloriesBurned?: number; notes?: string; groupId?: string }) {
  const { data } = await api.post<{ checkIn: CheckIn }>("/check-ins", input);
  return data.checkIn;
}

export async function deleteCheckIn(id: string) {
  await api.delete(`/check-ins/${id}`);
}
