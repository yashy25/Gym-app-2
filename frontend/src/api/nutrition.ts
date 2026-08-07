import { api } from "./client";
import { NutritionEntry, MealType } from "../types";

export interface FoodDbEntry {
  name: string;
  servingLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export async function searchFoods(q: string) {
  const { data } = await api.get<{ results: FoodDbEntry[] }>("/nutrition/foods/search", { params: { q } });
  return data.results;
}

export async function listEntries(date: string) {
  const { data } = await api.get<{ entries: NutritionEntry[]; totals: { calories: number; proteinG: number; carbsG: number; fatG: number } }>(
    "/nutrition/entries",
    { params: { date } }
  );
  return data;
}

export async function createEntry(input: {
  date?: string;
  mealType: MealType;
  name: string;
  calories: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
}) {
  const { data } = await api.post<{ entry: NutritionEntry }>("/nutrition/entries", input);
  return data.entry;
}

export async function deleteEntry(id: string) {
  await api.delete(`/nutrition/entries/${id}`);
}

export async function weeklySummary() {
  const { data } = await api.get<{ days: { date: string; calories: number }[] }>("/nutrition/summary/weekly");
  return data.days;
}

export async function getCalorieGoal() {
  const { data } = await api.get<{ dailyCalorieGoal: number | null; source: string; bmr?: number; tdee?: number; message?: string }>(
    "/users/me/calorie-goal"
  );
  return data;
}
