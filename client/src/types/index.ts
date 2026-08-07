export type Goal = 'LOSE_WEIGHT' | 'BUILD_MUSCLE' | 'MAINTAIN' | 'ENDURANCE' | 'GENERAL_FITNESS';
export type ActivityLevel = 'SEDENTARY' | 'LIGHT' | 'MODERATE' | 'ACTIVE' | 'VERY_ACTIVE';
export type ExperienceLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  age: number | null;
  weightKg: number | null;
  heightCm: number | null;
  gender: string | null;
  goal: Goal | null;
  activityLevel: ActivityLevel | null;
  experienceLevel: ExperienceLevel | null;
  dailyCalorieGoal: number | null;
  appleHealthConnected: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutExercise {
  id?: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number | null;
  notes: string | null;
}

export interface WorkoutDay {
  id?: string;
  dayIndex?: number;
  name: string;
  exercises: WorkoutExercise[];
}

export interface PlanMember {
  id: string;
  role: 'OWNER' | 'MEMBER';
  user: { id: string; name: string; email: string; avatarUrl: string | null };
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string | null;
  goal: Goal | null;
  inviteCode: string;
  isAiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: { id: string; name: string; email?: string };
  days?: WorkoutDay[];
  members?: PlanMember[];
  _count?: { members: number; days: number };
}

export interface GymLog {
  id: string;
  date: string;
  durationMinutes: number | null;
  caloriesBurned: number | null;
  notes: string | null;
  plan?: { id: string; name: string } | null;
}

export interface GymStats {
  totalVisits: number;
  uniqueDaysLogged: number;
  currentStreak: number;
  visitsThisWeek: number;
}

export interface CalorieEntry {
  id: string;
  date: string;
  mealType: MealType;
  foodName: string;
  calories: number;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
}

export interface BurnedEntry {
  id: string;
  date: string;
  activityType: string;
  calories: number;
  durationMinutes: number | null;
  source: 'MANUAL' | 'APPLE_HEALTH';
}

export interface CalorieSummary {
  date: string;
  consumed: number;
  burned: number;
  net: number;
  goal: number | null;
  remaining: number | null;
  protein: number;
  carbs: number;
  fat: number;
}
