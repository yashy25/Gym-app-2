export type Goal = "LOSE_FAT" | "BUILD_MUSCLE" | "GAIN_STRENGTH" | "IMPROVE_ENDURANCE" | "GENERAL_FITNESS" | "MAINTAIN";
export type ExperienceLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type Gender = "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
export type Equipment = "FULL_GYM" | "HOME_DUMBBELLS" | "BODYWEIGHT_ONLY";
export type PlanRole = "EDITOR" | "VIEWER";
export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  authProvider: "LOCAL" | "GOOGLE" | "APPLE";
  dateOfBirth?: string | null;
  gender?: Gender | null;
  heightCm?: number | null;
  weightKg?: number | null;
  goal?: Goal | null;
  experienceLevel?: ExperienceLevel | null;
  activityLevel?: number | null;
  dailyCalorieGoal?: number | null;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string | null;
  inviteCode: string;
  createdAt: string;
  members: { id: string; role: string; user: { id: string; name: string; avatarUrl?: string | null } }[];
  _count?: { plans: number; checkIns: number };
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  description?: string | null;
}

export interface WorkoutExerciseEntry {
  id: string;
  order: number;
  sets: number;
  reps: string;
  restSeconds: number;
  targetWeightKg?: number | null;
  notes?: string | null;
  exercise: Exercise;
}

export interface WorkoutDay {
  id: string;
  name: string;
  order: number;
  dayOfWeek?: number | null;
  exercises: WorkoutExerciseEntry[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description?: string | null;
  goal?: Goal | null;
  difficulty?: ExperienceLevel | null;
  isAiGenerated: boolean;
  createdById: string;
  createdBy?: { id: string; name: string; avatarUrl?: string | null };
  groupId?: string | null;
  group?: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
  days: WorkoutDay[];
  collaborators?: { id: string; role: PlanRole; user: { id: string; name: string; email: string; avatarUrl?: string | null } }[];
}

export interface CheckIn {
  id: string;
  date: string;
  durationMinutes?: number | null;
  caloriesBurned?: number | null;
  notes?: string | null;
  groupId?: string | null;
}

export interface NutritionEntry {
  id: string;
  date: string;
  mealType: MealType;
  name: string;
  calories: number;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
}

export interface HealthSyncEntry {
  id: string;
  date: string;
  activeCalories?: number | null;
  workoutType?: string | null;
  durationMinutes?: number | null;
  distanceKm?: number | null;
}
