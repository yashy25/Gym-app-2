import { api } from "./client";
import { WorkoutDay, WorkoutPlan } from "./types";

export async function listPlans() {
  const { data } = await api.get<{ plans: WorkoutPlan[] }>("/plans");
  return data.plans;
}

export async function getPlan(id: string) {
  const { data } = await api.get<{ plan: WorkoutPlan }>(`/plans/${id}`);
  return data.plan;
}

export interface CreatePlanInput {
  title: string;
  description?: string;
  goal?: string;
  daysPerWeek?: number;
  difficulty?: string;
  groupId?: string;
  isAiGenerated?: boolean;
  days: WorkoutDay[];
}

export async function createPlan(input: CreatePlanInput) {
  const { data } = await api.post<{ plan: WorkoutPlan }>("/plans", input);
  return data.plan;
}

export async function updatePlanMeta(id: string, update: Partial<CreatePlanInput>) {
  const { data } = await api.patch<{ plan: WorkoutPlan }>(`/plans/${id}`, update);
  return data.plan;
}

export async function replacePlanDays(id: string, days: WorkoutDay[]) {
  const { data } = await api.put<{ plan: WorkoutPlan }>(`/plans/${id}/days`, { days });
  return data.plan;
}

export async function deletePlan(id: string) {
  await api.delete(`/plans/${id}`);
}

export async function sharePlan(id: string, params: { email?: string; userId?: string; role?: "collaborator" | "viewer" }) {
  const { data } = await api.post(`/plans/${id}/share`, params);
  return data.member;
}

export async function unsharePlan(id: string, userId: string) {
  await api.delete(`/plans/${id}/share/${userId}`);
}
