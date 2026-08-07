import { api } from "./client";
import { WorkoutPlan } from "../types";

export interface PlanDayInput {
  name: string;
  exercises: {
    name: string;
    muscleGroup?: string;
    sets: number;
    reps: string;
    restSeconds?: number;
    notes?: string;
  }[];
}

export interface CreatePlanInput {
  name: string;
  description?: string;
  goal?: string;
  difficulty?: string;
  groupId?: string;
  days: PlanDayInput[];
  isAiGenerated?: boolean;
}

export async function fetchPlans() {
  const { data } = await api.get<{ plans: WorkoutPlan[] }>("/plans");
  return data.plans;
}

export async function fetchPlan(id: string) {
  const { data } = await api.get<{ plan: WorkoutPlan }>(`/plans/${id}`);
  return data.plan;
}

export async function createPlan(input: CreatePlanInput) {
  const { data } = await api.post<{ plan: WorkoutPlan }>("/plans", input);
  return data.plan;
}

export async function updatePlan(id: string, input: Partial<CreatePlanInput>) {
  const { data } = await api.put<{ plan: WorkoutPlan }>(`/plans/${id}`, input);
  return data.plan;
}

export async function deletePlan(id: string) {
  await api.delete(`/plans/${id}`);
}

export async function sharePlan(id: string, email: string) {
  await api.post(`/plans/${id}/share`, { email });
}
