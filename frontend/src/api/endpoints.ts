import { api } from "./client";
import type {
  User,
  WorkoutPlan,
  WorkoutGroup,
  GroupInvite,
  GymCheckIn,
  FoodEntry,
  HealthSyncEntry,
  AiGeneratedPlan,
  WorkoutDay,
  FitnessGoal,
  ExperienceLevel,
  Sex,
  MealType,
} from "../types";

// --- Auth ---
export const AuthApi = {
  signup: (name: string, email: string, password: string) =>
    api.post<{ user: User; accessToken: string }>("/auth/signup", { name, email, password }),
  login: (email: string, password: string) =>
    api.post<{ user: User; accessToken: string }>("/auth/login", { email, password }),
  google: (idToken: string) =>
    api.post<{ user: User; accessToken: string }>("/auth/google", { idToken }),
  refresh: () => api.post<{ user: User; accessToken: string }>("/auth/refresh"),
  logout: () => api.post<void>("/auth/logout"),
  me: () => api.get<{ user: User }>("/auth/me"),
};

// --- Users / profile ---
export const UserApi = {
  updateProfile: (data: Partial<User>) => api.patch<{ user: User }>("/users/me", data),
  calorieSummary: () =>
    api.get<{ bmr: number | null; tdee: number | null; goal?: number; reason?: string }>(
      "/users/me/calorie-summary"
    ),
};

// --- Groups ---
export const GroupApi = {
  list: () => api.get<{ groups: WorkoutGroup[] }>("/groups"),
  get: (groupId: string) => api.get<{ group: WorkoutGroup }>(`/groups/${groupId}`),
  create: (name: string, description?: string) =>
    api.post<{ group: WorkoutGroup }>("/groups", { name, description }),
  invite: (groupId: string, email: string) =>
    api.post<{ invite: GroupInvite }>(`/groups/${groupId}/invites`, { email }),
  pendingInvites: () => api.get<{ invites: GroupInvite[] }>("/groups/invites/pending"),
  respondInvite: (inviteId: string, accept: boolean) =>
    api.post<{ success: boolean }>(`/groups/invites/${inviteId}/respond`, { accept }),
  removeMember: (groupId: string, userId: string) =>
    api.delete<void>(`/groups/${groupId}/members/${userId}`),
};

// --- Workout plans ---
export const PlanApi = {
  list: () => api.get<{ plans: WorkoutPlan[] }>("/workout-plans"),
  get: (planId: string) => api.get<{ plan: WorkoutPlan }>(`/workout-plans/${planId}`),
  create: (data: {
    name: string;
    description?: string;
    groupId?: string;
    days: WorkoutDay[];
    isAiGenerated?: boolean;
    aiRationale?: string;
  }) => api.post<{ plan: WorkoutPlan }>("/workout-plans", data),
  update: (planId: string, data: { name?: string; description?: string; days?: WorkoutDay[] }) =>
    api.put<{ plan: WorkoutPlan }>(`/workout-plans/${planId}`, data),
  remove: (planId: string) => api.delete<void>(`/workout-plans/${planId}`),
  share: (planId: string, groupId: string) =>
    api.post<{ plan: WorkoutPlan }>(`/workout-plans/${planId}/share`, { groupId }),
};

// --- Gym check-ins ---
export const GymLogApi = {
  list: (from?: string, to?: string) => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const qs = params.toString();
    return api.get<{ checkIns: GymCheckIn[] }>(`/gym-logs${qs ? `?${qs}` : ""}`);
  },
  streak: () => api.get<{ streak: number; totalCheckIns: number }>("/gym-logs/streak"),
  create: (data: {
    date: string;
    durationMinutes?: number;
    caloriesBurned?: number;
    notes?: string;
    planId?: string;
  }) => api.post<{ checkIn: GymCheckIn }>("/gym-logs", data),
  remove: (checkInId: string) => api.delete<void>(`/gym-logs/${checkInId}`),
};

// --- Calorie / food tracker ---
export const FoodApi = {
  list: (date?: string) =>
    api.get<{ entries: FoodEntry[]; totals: { calories: number; proteinG: number; carbsG: number; fatG: number } }>(
      `/food${date ? `?date=${date}` : ""}`
    ),
  create: (data: {
    date: string;
    mealType: MealType;
    name: string;
    calories: number;
    proteinG?: number;
    carbsG?: number;
    fatG?: number;
  }) => api.post<{ entry: FoodEntry }>("/food", data),
  remove: (entryId: string) => api.delete<void>(`/food/${entryId}`),
};

// --- Apple Health / manual activity sync ---
export const HealthApi = {
  list: (from?: string, to?: string) => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const qs = params.toString();
    return api.get<{ entries: HealthSyncEntry[]; totalCaloriesBurned: number }>(
      `/health-sync${qs ? `?${qs}` : ""}`
    );
  },
  manualEntry: (data: {
    date: string;
    workoutType?: string;
    durationMinutes?: number;
    caloriesBurned: number;
  }) => api.post<{ entry: HealthSyncEntry }>("/health-sync/manual", data),
  bulkSync: (entries: { date: string; workoutType?: string; durationMinutes?: number; caloriesBurned: number }[]) =>
    api.post<{ created: number }>("/health-sync/apple-health/sync", { entries }),
  remove: (entryId: string) => api.delete<void>(`/health-sync/${entryId}`),
};

// --- AI workout generator ---
export const AiApi = {
  generate: (data: {
    goal: FitnessGoal;
    experience: ExperienceLevel;
    daysPerWeek: number;
    sessionLength: number;
    equipment: string;
    injuries?: string;
    age?: number;
    weightKg?: number;
    heightCm?: number;
    sex?: Sex;
    saveAsPlan?: boolean;
    groupId?: string;
  }) => api.post<{ generated: AiGeneratedPlan; plan?: WorkoutPlan }>("/ai/generate-workout", data),
};
