import { api } from "./client";
import { GeneratedPlan } from "../types";

export interface QuestionnaireInput {
  goal: string;
  experienceLevel: string;
  age: number;
  sex?: string;
  weightKg: number;
  heightCm: number;
  daysPerWeek: number;
  equipment: string;
  injuries?: string;
  notes?: string;
  saveAsPlan?: boolean;
}

export async function generatePlan(input: QuestionnaireInput) {
  const { data } = await api.post<{ plan: GeneratedPlan; planId?: string }>(
    "/ai/generate-plan",
    input
  );
  return data;
}
