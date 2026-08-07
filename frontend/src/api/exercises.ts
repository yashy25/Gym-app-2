import { api } from "./client";
import { Exercise } from "../types";

export async function listExercises(search?: string) {
  const { data } = await api.get<{ exercises: Exercise[] }>("/exercises", { params: search ? { search } : {} });
  return data.exercises;
}
