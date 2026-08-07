import { z } from "zod";

export const equipmentEnum = z.enum(["FULL_GYM", "HOME_DUMBBELLS", "BODYWEIGHT_ONLY"]);

export const aiIntakeSchema = z.object({
  goal: z.enum(["LOSE_FAT", "BUILD_MUSCLE", "GAIN_STRENGTH", "IMPROVE_ENDURANCE", "GENERAL_FITNESS", "MAINTAIN"]),
  experienceLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  age: z.number().int().min(13).max(100),
  weightKg: z.number().min(30).max(300),
  heightCm: z.number().min(120).max(250),
  gender: z.enum(["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"]),
  daysPerWeek: z.number().int().min(1).max(6),
  equipment: equipmentEnum,
  injuries: z.string().max(300).optional(),
  notes: z.string().max(300).optional(),
});

export type AiIntakeInput = z.infer<typeof aiIntakeSchema>;

export const aiGeneratedPlanSchema = z.object({
  planName: z.string(),
  summary: z.string(),
  days: z
    .array(
      z.object({
        name: z.string(),
        exercises: z.array(
          z.object({
            exerciseName: z.string(),
            sets: z.number().int().min(1).max(10),
            reps: z.string(),
            restSeconds: z.number().int().min(0).max(300),
            notes: z.string().optional(),
          })
        ),
      })
    )
    .min(1),
});

export type AiGeneratedPlan = z.infer<typeof aiGeneratedPlanSchema>;
