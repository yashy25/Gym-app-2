export interface AiWorkoutInput {
  goal: string;
  experienceLevel: string;
  daysPerWeek: number;
  equipment: string[];
  injuries?: string | null;
  age?: number | null;
  weightKg?: number | null;
  heightCm?: number | null;
  gender?: string | null;
}

export interface GeneratedExercise {
  name: string;
  sets: number;
  reps: string;
  restSeconds: number | null;
  notes: string | null;
}

export interface GeneratedDay {
  name: string;
  exercises: GeneratedExercise[];
}

export interface GeneratedPlan {
  name: string;
  description: string;
  days: GeneratedDay[];
}
