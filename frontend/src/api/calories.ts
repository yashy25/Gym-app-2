import { api } from "./client";
import { CalorieSummary } from "../types";

export async function fetchCalorieSummary(date: string) {
  const { data } = await api.get<CalorieSummary>("/calories", { params: { date } });
  return data;
}

export interface FoodEntryInput {
  date: string;
  mealType?: string;
  name: string;
  calories: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
  servingInfo?: string;
}

export async function addFoodEntry(input: FoodEntryInput) {
  const { data } = await api.post("/calories", input);
  return data.entry;
}

export async function removeFoodEntry(id: string) {
  await api.delete(`/calories/${id}`);
}
