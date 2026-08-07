import { Gender } from "@prisma/client";

interface BmrInput {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender | null | undefined;
}

/** Mifflin-St Jeor Equation */
export function calculateBmr({ weightKg, heightCm, age, gender }: BmrInput): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "FEMALE") return Math.round(base - 161);
  if (gender === "MALE") return Math.round(base + 5);
  return Math.round(base - 78); // midpoint for other/unspecified
}

export function calculateTdee(bmr: number, activityLevel: number): number {
  return Math.round(bmr * activityLevel);
}

export function ageFromDateOfBirth(dateOfBirth: Date): number {
  const diff = Date.now() - dateOfBirth.getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}
