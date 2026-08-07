import { api } from "./client";
import { WorkoutDay, WorkoutPlan } from "./types";

export interface Questionnaire {
  goal: "lose_weight" | "build_muscle" | "endurance" | "general_fitness" | "strength";
  age: number;
  sex: "male" | "female" | "other";
  weightKg: number;
  heightCm?: number;
  experienceLevel: "beginner" | "intermediate" | "advanced";
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  equipment: "full_gym" | "home_basic" | "bodyweight_only";
  daysPerWeek: number;
  injuriesOrNotes?: string;
  save?: boolean;
}

export interface GeneratedPlanPreview {
  title: string;
  description: string;
  goal: string;
  daysPerWeek: number;
  difficulty: string;
  days: WorkoutDay[];
  aiNotes?: string;
  source: "anthropic" | "rule_based";
}

export async function generateAiPlan(questionnaire: Questionnaire) {
  const { data } = await api.post<
    { plan: GeneratedPlanPreview; saved: false } | { plan: WorkoutPlan; saved: true; aiNotes?: string; source: string }
  >("/ai/generate-plan", questionnaire);
  return data;
}
