import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      email: "alice@example.com",
      name: "Alice Johnson",
      passwordHash,
      sex: "FEMALE",
      heightCm: 165,
      weightKg: 62,
      goal: "BUILD_MUSCLE",
      experienceLevel: "INTERMEDIATE",
      activityLevel: "ACTIVE",
      dateOfBirth: new Date("1996-04-12"),
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: {
      email: "bob@example.com",
      name: "Bob Martinez",
      passwordHash,
      sex: "MALE",
      heightCm: 180,
      weightKg: 82,
      goal: "STRENGTH",
      experienceLevel: "INTERMEDIATE",
      activityLevel: "MODERATE",
      dateOfBirth: new Date("1994-09-03"),
    },
  });

  const group = await prisma.workoutGroup.upsert({
    where: { id: "seed-group-gym-buddies" },
    update: {},
    create: {
      id: "seed-group-gym-buddies",
      name: "Gym Buddies",
      description: "Alice & Bob's shared training crew",
      ownerId: alice.id,
      members: {
        create: [
          { userId: alice.id, role: "OWNER" },
          { userId: bob.id, role: "MEMBER" },
        ],
      },
    },
  });

  await prisma.workoutPlan.upsert({
    where: { id: "seed-plan-ppl" },
    update: {},
    create: {
      id: "seed-plan-ppl",
      name: "Push / Pull / Legs",
      description: "Classic 3-day split shared with the group",
      createdById: alice.id,
      groupId: group.id,
      days: {
        create: [
          {
            name: "Day 1 - Push",
            dayOrder: 0,
            exercises: {
              create: [
                { name: "Barbell Bench Press", muscleGroup: "Chest", sets: 4, reps: "6-8", restSeconds: 120, exerciseOrder: 0 },
                { name: "Overhead Press", muscleGroup: "Shoulders", sets: 3, reps: "8-10", restSeconds: 90, exerciseOrder: 1 },
                { name: "Cable Tricep Pushdown", muscleGroup: "Triceps", sets: 3, reps: "12-15", restSeconds: 60, exerciseOrder: 2 },
              ],
            },
          },
          {
            name: "Day 2 - Pull",
            dayOrder: 1,
            exercises: {
              create: [
                { name: "Deadlift", muscleGroup: "Back", sets: 3, reps: "5", restSeconds: 150, exerciseOrder: 0 },
                { name: "Pull-Ups", muscleGroup: "Back", sets: 4, reps: "AMRAP", restSeconds: 90, exerciseOrder: 1 },
                { name: "Barbell Curl", muscleGroup: "Biceps", sets: 3, reps: "10-12", restSeconds: 60, exerciseOrder: 2 },
              ],
            },
          },
          {
            name: "Day 3 - Legs",
            dayOrder: 2,
            exercises: {
              create: [
                { name: "Back Squat", muscleGroup: "Legs", sets: 4, reps: "6-8", restSeconds: 150, exerciseOrder: 0 },
                { name: "Romanian Deadlift", muscleGroup: "Hamstrings", sets: 3, reps: "8-10", restSeconds: 90, exerciseOrder: 1 },
                { name: "Standing Calf Raise", muscleGroup: "Calves", sets: 4, reps: "15-20", restSeconds: 45, exerciseOrder: 2 },
              ],
            },
          },
        ],
      },
    },
  });

  console.log("Seed data created:");
  console.log("  alice@example.com / password123");
  console.log("  bob@example.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
