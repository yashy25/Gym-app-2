import { AiIntakeInput } from "../utils/validation.ai";

export interface SplitDay {
  name: string;
  muscleGroups: string[];
}

/** Chooses a well-established training split based on how many days/week the user can train. */
export function chooseSplit(daysPerWeek: number): SplitDay[] {
  switch (daysPerWeek) {
    case 1:
      return [{ name: "Full Body", muscleGroups: ["CHEST", "BACK", "LEGS", "SHOULDERS", "CORE"] }];
    case 2:
      return [
        { name: "Full Body A", muscleGroups: ["CHEST", "BACK", "LEGS", "CORE"] },
        { name: "Full Body B", muscleGroups: ["SHOULDERS", "ARMS", "LEGS", "CORE"] },
      ];
    case 3:
      return [
        { name: "Full Body A", muscleGroups: ["CHEST", "BACK", "LEGS"] },
        { name: "Full Body B", muscleGroups: ["SHOULDERS", "ARMS", "CORE"] },
        { name: "Full Body C", muscleGroups: ["LEGS", "BACK", "CHEST"] },
      ];
    case 4:
      return [
        { name: "Upper Body A", muscleGroups: ["CHEST", "BACK", "SHOULDERS"] },
        { name: "Lower Body A", muscleGroups: ["LEGS", "GLUTES", "CORE"] },
        { name: "Upper Body B", muscleGroups: ["BACK", "CHEST", "ARMS"] },
        { name: "Lower Body B", muscleGroups: ["LEGS", "GLUTES", "CORE"] },
      ];
    case 5:
      return [
        { name: "Push (Chest, Shoulders, Triceps)", muscleGroups: ["CHEST", "SHOULDERS", "ARMS"] },
        { name: "Pull (Back, Biceps)", muscleGroups: ["BACK", "ARMS"] },
        { name: "Legs", muscleGroups: ["LEGS", "GLUTES"] },
        { name: "Upper Body", muscleGroups: ["CHEST", "BACK", "SHOULDERS"] },
        { name: "Lower Body & Core", muscleGroups: ["LEGS", "GLUTES", "CORE"] },
      ];
    default:
      return [
        { name: "Push (Chest, Shoulders, Triceps)", muscleGroups: ["CHEST", "SHOULDERS", "ARMS"] },
        { name: "Pull (Back, Biceps)", muscleGroups: ["BACK", "ARMS"] },
        { name: "Legs", muscleGroups: ["LEGS", "GLUTES"] },
        { name: "Push (Chest, Shoulders, Triceps)", muscleGroups: ["CHEST", "SHOULDERS", "ARMS"] },
        { name: "Pull (Back, Biceps)", muscleGroups: ["BACK", "ARMS"] },
        { name: "Legs & Core", muscleGroups: ["LEGS", "GLUTES", "CORE"] },
      ];
  }
}

export interface SetRepScheme {
  sets: number;
  reps: string;
  restSeconds: number;
}

/** Sets/reps/rest tuned to the stated training goal. */
export function schemeForGoal(goal: AiIntakeInput["goal"], experienceLevel: AiIntakeInput["experienceLevel"]): SetRepScheme {
  switch (goal) {
    case "GAIN_STRENGTH":
      return { sets: experienceLevel === "BEGINNER" ? 4 : 5, reps: "3-6", restSeconds: 150 };
    case "BUILD_MUSCLE":
      return { sets: 4, reps: "8-12", restSeconds: 90 };
    case "LOSE_FAT":
      return { sets: 3, reps: "12-15", restSeconds: 45 };
    case "IMPROVE_ENDURANCE":
      return { sets: 3, reps: "15-20", restSeconds: 30 };
    default:
      return { sets: 3, reps: "10-12", restSeconds: 60 };
  }
}

export function exercisesPerMuscleGroup(daysPerWeek: number): number {
  return daysPerWeek <= 2 ? 3 : 2;
}

export const equipmentToAllowedTags: Record<AiIntakeInput["equipment"], string[]> = {
  FULL_GYM: ["Barbell", "Dumbbell", "Machine", "Cable", "Bodyweight", "Kettlebell"],
  HOME_DUMBBELLS: ["Dumbbell", "Bodyweight", "Kettlebell"],
  BODYWEIGHT_ONLY: ["Bodyweight"],
};
