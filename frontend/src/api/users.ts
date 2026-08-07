import { api } from "./client";
import { User, Goal, ExperienceLevel, Gender } from "../types";

export async function updateMe(input: Partial<{
  name: string;
  dateOfBirth: string;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  goal: Goal;
  experienceLevel: ExperienceLevel;
  activityLevel: number;
  dailyCalorieGoal: number;
}>) {
  const { data } = await api.patch<{ user: User }>("/users/me", input);
  return data.user;
}
