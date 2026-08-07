export type Sex = "MALE" | "FEMALE" | "OTHER" | "UNSPECIFIED";
export type ActivityLevel = "SEDENTARY" | "LIGHT" | "MODERATE" | "ACTIVE" | "VERY_ACTIVE";
export type FitnessGoal =
  | "LOSE_FAT"
  | "BUILD_MUSCLE"
  | "MAINTAIN"
  | "IMPROVE_ENDURANCE"
  | "GENERAL_HEALTH"
  | "STRENGTH";
export type ExperienceLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  dateOfBirth?: string | null;
  sex: Sex;
  heightCm?: number | null;
  weightKg?: number | null;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
  experienceLevel: ExperienceLevel;
  dailyCalorieGoal?: number | null;
}

export interface WorkoutExercise {
  id?: string;
  name: string;
  muscleGroup?: string;
  sets: number;
  reps: string;
  restSeconds?: number;
  notes?: string;
}

export interface WorkoutDay {
  id?: string;
  name: string;
  notes?: string;
  exercises: WorkoutExercise[];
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
  aiRationale?: string | null;
  days: WorkoutDay[];
  createdAt?: string;
  updatedAt?: string;
}

export interface GroupMember {
  id: string;
  userId: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  user: { id: string; name: string; avatarUrl?: string | null; email?: string };
}

export interface WorkoutGroup {
  id: string;
  name: string;
  description?: string | null;
  ownerId: string;
  members: GroupMember[];
  workoutPlans?: WorkoutPlan[];
  _count?: { workoutPlans: number };
}

export interface GroupInvite {
  id: string;
  groupId: string;
  email: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  group?: WorkoutGroup;
}

export interface GymCheckIn {
  id: string;
  date: string;
  durationMinutes?: number | null;
  caloriesBurned?: number | null;
  notes?: string | null;
  planId?: string | null;
  plan?: { id: string; name: string } | null;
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
}

export interface HealthSyncEntry {
  id: string;
  date: string;
  workoutType?: string | null;
  durationMinutes?: number | null;
  caloriesBurned: number;
  source: "APPLE_HEALTH" | "MANUAL";
}

export interface AiGeneratedPlan {
  planName: string;
  summary: string;
  days: WorkoutDay[];
}
