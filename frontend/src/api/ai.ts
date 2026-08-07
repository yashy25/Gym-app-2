import { api } from "./client";
import { WorkoutPlan, Goal, ExperienceLevel, Gender, Equipment } from "../types";

export interface AiIntakeInput {
  goal: Goal;
  experienceLevel: ExperienceLevel;
  age: number;
  weightKg: number;
  heightCm: number;
  gender: Gender;
  daysPerWeek: number;
  equipment: Equipment;
  injuries?: string;
  notes?: string;
}

export async function generatePlan(input: AiIntakeInput) {
  const { data } = await api.post<{ plan: WorkoutPlan; generatedBy: "ai" | "rule-based" }>("/ai/generate-plan", input);
  return data;
}
