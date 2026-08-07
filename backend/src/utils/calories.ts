import { Sex, ActivityLevel } from "@prisma/client";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  VERY_ACTIVE: 1.9,
};

/** Mifflin-St Jeor equation for Basal Metabolic Rate. */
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
  return base - 78; // average offset for OTHER/UNSPECIFIED
}

export function calculateTdee(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export function ageFromDateOfBirth(dateOfBirth: Date): number {
  const diff = Date.now() - dateOfBirth.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}
