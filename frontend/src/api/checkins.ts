import { api } from "./client";
import { GymCheckIn } from "./types";

export interface CheckInsResponse {
  checkIns: GymCheckIn[];
  streak: { current: number; longest: number };
  totalCheckIns: number;
}

export async function listCheckIns(from?: string, to?: string) {
  const { data } = await api.get<CheckInsResponse>("/checkins", { params: { from, to } });
  return data;
}

export async function checkInToday(note?: string) {
  const { data } = await api.post<{ checkIn: GymCheckIn }>("/checkins", { note });
  return data.checkIn;
}

export async function deleteCheckIn(id: string) {
  await api.delete(`/checkins/${id}`);
}
