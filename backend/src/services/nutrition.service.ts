interface BmrInput {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: "male" | "female" | "other";
}

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_ADJUSTMENT: Record<string, number> = {
  lose_weight: -500,
  build_muscle: 300,
  strength: 200,
  endurance: 0,
  general_fitness: 0,
};

// Mifflin-St Jeor equation.
export function calculateBmr({ weightKg, heightCm, age, sex }: BmrInput): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (sex === "male") return Math.round(base + 5);
  if (sex === "female") return Math.round(base - 161);
  return Math.round(base - 78); // average offset for "other"
}

export function calculateTdee(bmr: number, activityLevel: string): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.375;
  return Math.round(bmr * multiplier);
}

export function calculateGoalCalories(tdee: number, goal: string): number {
  const adjustment = GOAL_ADJUSTMENT[goal] ?? 0;
  return Math.max(1200, tdee + adjustment);
}
