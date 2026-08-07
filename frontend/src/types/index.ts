export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  age?: number | null;
  sex?: "MALE" | "FEMALE" | "OTHER" | null;
  heightCm?: number | null;
  weightKg?: number | null;
  activityLevel?:
    | "SEDENTARY"
    | "LIGHTLY_ACTIVE"
    | "MODERATELY_ACTIVE"
    | "VERY_ACTIVE"
    | "EXTREMELY_ACTIVE"
    | null;
  fitnessGoal?:
    | "LOSE_FAT"
    | "BUILD_MUSCLE"
    | "MAINTAIN"
    | "IMPROVE_ENDURANCE"
    | "GENERAL_HEALTH"
    | null;
  experienceLevel?: string | null;
  equipmentAccess?: string | null;
  dailyCalorieTarget?: number | null;
}

export interface GroupMemberSummary {
  id: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  user: { id: string; name: string; avatarUrl?: string | null };
}

export interface Group {
  id: string;
  name: string;
  inviteCode: string;
  createdAt: string;
  members: GroupMemberSummary[];
  _count?: { workoutPlans: number };
}

export interface Exercise {
  id?: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds?: number;
  notes?: string;
}

export interface WorkoutDay {
  id?: string;
  name: string;
  exercises: Exercise[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description?: string | null;
  goal?: string | null;
  difficulty?: string | null;
  daysPerWeek?: number | null;
  source: "MANUAL" | "AI_GENERATED";
  groupId?: string | null;
  group?: { id: string; name: string } | null;
  createdBy?: { id: string; name: string; avatarUrl?: string | null };
  days: WorkoutDay[];
  createdAt: string;
}

export interface WorkoutLog {
  id: string;
  date: string;
  durationMinutes?: number | null;
  caloriesBurned?: number | null;
  notes?: string | null;
  plan?: { id: string; name: string } | null;
}

export interface CalorieEntry {
  id: string;
  name: string;
  calories: number;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
  mealType: "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
  date: string;
}

export interface HealthActivity {
  id: string;
  source: "APPLE_HEALTH" | "MANUAL";
  activityType: string;
  caloriesBurned: number;
  durationMinutes?: number | null;
  date: string;
}
