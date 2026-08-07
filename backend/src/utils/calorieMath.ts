type Sex = "MALE" | "FEMALE" | "OTHER";
type ActivityLevel =
  | "SEDENTARY"
  | "LIGHTLY_ACTIVE"
  | "MODERATELY_ACTIVE"
  | "VERY_ACTIVE"
  | "EXTREMELY_ACTIVE";
type FitnessGoal = "LOSE_FAT" | "BUILD_MUSCLE" | "MAINTAIN" | "IMPROVE_ENDURANCE" | "GENERAL_HEALTH";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  SEDENTARY: 1.2,
  LIGHTLY_ACTIVE: 1.375,
  MODERATELY_ACTIVE: 1.55,
  VERY_ACTIVE: 1.725,
  EXTREMELY_ACTIVE: 1.9,
};

const GOAL_ADJUSTMENT: Record<FitnessGoal, number> = {
  LOSE_FAT: -500,
  BUILD_MUSCLE: 300,
  MAINTAIN: 0,
  IMPROVE_ENDURANCE: 0,
  GENERAL_HEALTH: 0,
};

/** Mifflin-St Jeor BMR formula. */
export function calculateBmr(params: {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
}): number {
  const { sex, weightKg, heightCm, age } = params;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (sex === "MALE") return base + 5;
  if (sex === "FEMALE") return base - 161;
  return base - 78; // midpoint approximation for "other"
}

export function calculateDailyCalorieTarget(params: {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
  activityLevel: ActivityLevel;
  fitnessGoal: FitnessGoal;
}): number {
  const bmr = calculateBmr(params);
  const tdee = bmr * ACTIVITY_MULTIPLIERS[params.activityLevel];
  const target = tdee + GOAL_ADJUSTMENT[params.fitnessGoal];
  return Math.round(target / 10) * 10;
}
