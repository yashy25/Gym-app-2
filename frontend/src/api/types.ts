export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  provider: string;
  age?: number | null;
  sex?: string | null;
  weightKg?: number | null;
  heightCm?: number | null;
  goal?: string | null;
  activityLevel?: string | null;
  experienceLevel?: string | null;
  equipment?: string | null;
  daysPerWeek?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Exercise {
  id?: string;
  name: string;
  muscleGroup?: string | null;
  sets: number;
  reps: string;
  restSeconds?: number | null;
  notes?: string | null;
  order: number;
}

export interface WorkoutDay {
  id?: string;
  dayOfWeek: number;
  label: string;
  order: number;
  exercises: Exercise[];
}

export interface PlanMember {
  id: string;
  userId: string;
  role: "owner" | "collaborator" | "viewer";
  user?: { id: string; name: string; avatarUrl?: string | null; email?: string };
}

export interface WorkoutPlan {
  id: string;
  title: string;
  description?: string | null;
  goal?: string | null;
  daysPerWeek?: number | null;
  difficulty?: string | null;
  isAiGenerated: boolean;
  ownerId: string;
  groupId?: string | null;
  createdAt: string;
  updatedAt: string;
  days: WorkoutDay[];
  members: PlanMember[];
  owner?: { id: string; name: string; avatarUrl?: string | null };
}

export interface GymCheckIn {
  id: string;
  userId: string;
  date: string;
  note?: string | null;
}

export interface WorkoutLog {
  id: string;
  userId: string;
  planId?: string | null;
  date: string;
  durationMinutes?: number | null;
  caloriesBurned?: number | null;
  notes?: string | null;
  exercisesCompleted: { name: string; sets?: number; reps?: string; weightKg?: number }[];
  plan?: { id: string; title: string } | null;
}

export interface FoodEntry {
  id: string;
  userId: string;
  date: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  name: string;
  calories: number;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
}

export interface NutritionSummary {
  date: string;
  consumed: { calories: number; protein: number; carbs: number; fat: number };
  target: { bmr: number; tdee: number; goalCalories: number } | null;
  caloriesBurnedExercise: number;
  netCalories: number;
  remaining: number | null;
}

export interface Friendship {
  id: string;
  status: "pending" | "accepted" | "declined";
  direction: "incoming" | "outgoing";
  friend: User;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string | null;
  inviteCode: string;
  ownerId: string;
  owner: { id: string; name: string; avatarUrl?: string | null };
  members: { id: string; userId: string; role: string; user: { id: string; name: string; avatarUrl?: string | null } }[];
}

export interface HealthEntry {
  id: string;
  userId: string;
  source: string;
  date: string;
  activeCalories?: number | null;
  totalCalories?: number | null;
  steps?: number | null;
  workoutType?: string | null;
  durationMinutes?: number | null;
}
