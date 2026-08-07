export type FitnessGoal =
  | "LOSE_WEIGHT"
  | "BUILD_MUSCLE"
  | "IMPROVE_ENDURANCE"
  | "GENERAL_FITNESS"
  | "STRENGTH"
  | "MAINTAIN";

export type ExperienceLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type Sex = "MALE" | "FEMALE" | "OTHER" | "UNSPECIFIED";
export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  provider: "LOCAL" | "GOOGLE";
  age?: number | null;
  sex?: Sex | null;
  weightKg?: number | null;
  heightCm?: number | null;
  goal?: FitnessGoal | null;
  experienceLevel?: ExperienceLevel | null;
  dailyCalorieGoal?: number | null;
  proteinGoalG?: number | null;
  carbsGoalG?: number | null;
  fatGoalG?: number | null;
  appleHealthConnected: boolean;
  createdAt: string;
}

export interface PlanExercise {
  id: string;
  name: string;
  muscleGroup?: string | null;
  sets: number;
  reps: string;
  restSeconds?: number | null;
  notes?: string | null;
  order: number;
}

export interface WorkoutDay {
  id: string;
  name: string;
  order: number;
  exercises: PlanExercise[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description?: string | null;
  createdById: string;
  createdBy?: { id: string; name: string; avatarUrl?: string | null };
  groupId?: string | null;
  group?: { id: string; name: string } | null;
  isAiGenerated: boolean;
  goal?: FitnessGoal | null;
  difficulty?: ExperienceLevel | null;
  days: WorkoutDay[];
  createdAt: string;
  updatedAt: string;
  _count?: { shares: number };
}

export interface GroupMember {
  id: string;
  role: "OWNER" | "MEMBER";
  user: { id: string; name: string; avatarUrl?: string | null };
}

export interface Group {
  id: string;
  name: string;
  description?: string | null;
  inviteCode: string;
  ownerId: string;
  members: GroupMember[];
  plans?: { id: string; name: string }[];
  createdAt: string;
  _count?: { plans: number };
}

export interface GymCheckIn {
  id: string;
  date: string;
  note?: string | null;
}

export interface LoggedExercise {
  id: string;
  name: string;
  sets?: number | null;
  reps?: string | null;
  weightKg?: number | null;
}

export interface WorkoutLog {
  id: string;
  date: string;
  durationMinutes?: number | null;
  caloriesBurned?: number | null;
  notes?: string | null;
  plan?: { id: string; name: string } | null;
  exercises: LoggedExercise[];
}

export interface FoodEntry {
  id: string;
  date: string;
  mealType: MealType;
  name: string;
  calories: number;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
  servingInfo?: string | null;
}

export interface CalorieSummary {
  entries: FoodEntry[];
  consumed: { calories: number; proteinG: number; carbsG: number; fatG: number };
  burned: number;
  net: number;
  goals: { calories: number; proteinG: number; carbsG: number; fatG: number };
}

export interface GeneratedExercise {
  name: string;
  muscleGroup?: string;
  sets: number;
  reps: string;
  restSeconds?: number;
  notes?: string;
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

export interface HealthSync {
  id: string;
  date: string;
  caloriesBurned?: number | null;
  activeMinutes?: number | null;
  steps?: number | null;
}
