import { api } from "./client";
import { FoodEntry, NutritionSummary } from "./types";

export async function listFoodEntries(date?: string) {
  const { data } = await api.get<{ date: string; entries: FoodEntry[] }>("/nutrition/entries", { params: { date } });
  return data.entries;
}

export interface CreateFoodEntryInput {
  date?: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export async function createFoodEntry(input: CreateFoodEntryInput) {
  const { data } = await api.post<{ entry: FoodEntry }>("/nutrition/entries", input);
  return data.entry;
}

export async function deleteFoodEntry(id: string) {
  await api.delete(`/nutrition/entries/${id}`);
}

export async function getNutritionSummary(date?: string) {
  const { data } = await api.get<NutritionSummary>("/nutrition/summary", { params: { date } });
  return data;
}
