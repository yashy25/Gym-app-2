import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const exercises = [
  // Chest
  { name: "Barbell Bench Press", muscleGroup: "CHEST", equipment: "Barbell" },
  { name: "Incline Dumbbell Press", muscleGroup: "CHEST", equipment: "Dumbbell" },
  { name: "Push-Up", muscleGroup: "CHEST", equipment: "Bodyweight" },
  { name: "Cable Chest Fly", muscleGroup: "CHEST", equipment: "Cable" },
  { name: "Chest Press Machine", muscleGroup: "CHEST", equipment: "Machine" },
  { name: "Dumbbell Floor Press", muscleGroup: "CHEST", equipment: "Dumbbell" },

  // Back
  { name: "Pull-Up", muscleGroup: "BACK", equipment: "Bodyweight" },
  { name: "Barbell Bent-Over Row", muscleGroup: "BACK", equipment: "Barbell" },
  { name: "Lat Pulldown", muscleGroup: "BACK", equipment: "Machine" },
  { name: "Seated Cable Row", muscleGroup: "BACK", equipment: "Cable" },
  { name: "Single-Arm Dumbbell Row", muscleGroup: "BACK", equipment: "Dumbbell" },
  { name: "Superman Hold", muscleGroup: "BACK", equipment: "Bodyweight" },
  { name: "Kettlebell Swing", muscleGroup: "BACK", equipment: "Kettlebell" },

  // Legs
  { name: "Barbell Back Squat", muscleGroup: "LEGS", equipment: "Barbell" },
  { name: "Dumbbell Goblet Squat", muscleGroup: "LEGS", equipment: "Dumbbell" },
  { name: "Bodyweight Squat", muscleGroup: "LEGS", equipment: "Bodyweight" },
  { name: "Walking Lunge", muscleGroup: "LEGS", equipment: "Bodyweight" },
  { name: "Dumbbell Lunge", muscleGroup: "LEGS", equipment: "Dumbbell" },
  { name: "Leg Press Machine", muscleGroup: "LEGS", equipment: "Machine" },
  { name: "Leg Extension Machine", muscleGroup: "LEGS", equipment: "Machine" },
  { name: "Romanian Deadlift", muscleGroup: "LEGS", equipment: "Barbell" },
  { name: "Kettlebell Goblet Squat", muscleGroup: "LEGS", equipment: "Kettlebell" },

  // Glutes
  { name: "Hip Thrust", muscleGroup: "GLUTES", equipment: "Barbell" },
  { name: "Glute Bridge", muscleGroup: "GLUTES", equipment: "Bodyweight" },
  { name: "Cable Kickback", muscleGroup: "GLUTES", equipment: "Cable" },
  { name: "Dumbbell Step-Up", muscleGroup: "GLUTES", equipment: "Dumbbell" },
  { name: "Bulgarian Split Squat", muscleGroup: "GLUTES", equipment: "Dumbbell" },

  // Shoulders
  { name: "Standing Barbell Overhead Press", muscleGroup: "SHOULDERS", equipment: "Barbell" },
  { name: "Dumbbell Shoulder Press", muscleGroup: "SHOULDERS", equipment: "Dumbbell" },
  { name: "Lateral Raise", muscleGroup: "SHOULDERS", equipment: "Dumbbell" },
  { name: "Pike Push-Up", muscleGroup: "SHOULDERS", equipment: "Bodyweight" },
  { name: "Cable Face Pull", muscleGroup: "SHOULDERS", equipment: "Cable" },
  { name: "Machine Shoulder Press", muscleGroup: "SHOULDERS", equipment: "Machine" },

  // Arms
  { name: "Barbell Curl", muscleGroup: "ARMS", equipment: "Barbell" },
  { name: "Dumbbell Bicep Curl", muscleGroup: "ARMS", equipment: "Dumbbell" },
  { name: "Triceps Dip", muscleGroup: "ARMS", equipment: "Bodyweight" },
  { name: "Cable Triceps Pushdown", muscleGroup: "ARMS", equipment: "Cable" },
  { name: "Dumbbell Hammer Curl", muscleGroup: "ARMS", equipment: "Dumbbell" },
  { name: "Overhead Dumbbell Triceps Extension", muscleGroup: "ARMS", equipment: "Dumbbell" },
  { name: "Diamond Push-Up", muscleGroup: "ARMS", equipment: "Bodyweight" },

  // Core
  { name: "Plank", muscleGroup: "CORE", equipment: "Bodyweight" },
  { name: "Hanging Leg Raise", muscleGroup: "CORE", equipment: "Bodyweight" },
  { name: "Cable Woodchopper", muscleGroup: "CORE", equipment: "Cable" },
  { name: "Russian Twist", muscleGroup: "CORE", equipment: "Bodyweight" },
  { name: "Dumbbell Side Bend", muscleGroup: "CORE", equipment: "Dumbbell" },
  { name: "Ab Wheel Rollout", muscleGroup: "CORE", equipment: "Bodyweight" },
  { name: "Kettlebell Turkish Get-Up", muscleGroup: "CORE", equipment: "Kettlebell" },

  // Cardio / full body
  { name: "Kettlebell Clean and Press", muscleGroup: "FULL_BODY", equipment: "Kettlebell" },
  { name: "Burpee", muscleGroup: "FULL_BODY", equipment: "Bodyweight" },
  { name: "Jump Rope", muscleGroup: "CARDIO", equipment: "Bodyweight" },
  { name: "Rowing Machine", muscleGroup: "CARDIO", equipment: "Machine" },
  { name: "Mountain Climbers", muscleGroup: "CARDIO", equipment: "Bodyweight" },
];

async function main() {
  for (const exercise of exercises) {
    await prisma.exercise.upsert({
      where: { name: exercise.name },
      update: { muscleGroup: exercise.muscleGroup, equipment: exercise.equipment },
      create: exercise,
    });
  }
  console.log(`Seeded ${exercises.length} exercises.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
