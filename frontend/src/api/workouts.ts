import { api } from "./client";
import { WorkoutPlan, Goal, ExperienceLevel } from "../types";

export async function listPlans() {
  const { data } = await api.get<{ plans: WorkoutPlan[] }>("/workouts");
  return data.plans;
}

export async function getPlan(id: string) {
  const { data } = await api.get<{ plan: WorkoutPlan }>(`/workouts/${id}`);
  return data.plan;
}

export async function createPlan(input: { name: string; description?: string; goal?: Goal; difficulty?: ExperienceLevel; groupId?: string }) {
  const { data } = await api.post<{ plan: WorkoutPlan }>("/workouts", input);
  return data.plan;
}

export async function updatePlan(id: string, input: Partial<{ name: string; description: string; goal: Goal; difficulty: ExperienceLevel; groupId: string }>) {
  const { data } = await api.patch<{ plan: WorkoutPlan }>(`/workouts/${id}`, input);
  return data.plan;
}

export async function deletePlan(id: string) {
  await api.delete(`/workouts/${id}`);
}

export async function duplicatePlan(id: string) {
  const { data } = await api.post<{ plan: WorkoutPlan }>(`/workouts/${id}/duplicate`);
  return data.plan;
}

export async function addDay(planId: string, input: { name: string; order: number; dayOfWeek?: number }) {
  const { data } = await api.post(`/workouts/${planId}/days`, input);
  return data.day;
}

export async function deleteDay(dayId: string) {
  await api.delete(`/workouts/days/${dayId}`);
}

export async function addExercise(
  dayId: string,
  input: { exerciseId: string; order: number; sets: number; reps: string; restSeconds: number; targetWeightKg?: number; notes?: string }
) {
  const { data } = await api.post(`/workouts/days/${dayId}/exercises`, input);
  return data.workoutExercise;
}

export async function updateExercise(weId: string, input: Partial<{ sets: number; reps: string; restSeconds: number; targetWeightKg: number; notes: string }>) {
  const { data } = await api.patch(`/workouts/exercises/${weId}`, input);
  return data.workoutExercise;
}

export async function deleteExercise(weId: string) {
  await api.delete(`/workouts/exercises/${weId}`);
}

export async function sharePlan(planId: string, email: string, role: "EDITOR" | "VIEWER") {
  const { data } = await api.post(`/workouts/${planId}/share`, { email, role });
  return data.collaborator;
}

export async function unsharePlan(planId: string, userId: string) {
  await api.delete(`/workouts/${planId}/share/${userId}`);
}
