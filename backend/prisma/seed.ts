import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123", 12);

  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      email: "alice@example.com",
      name: "Alice Johnson",
      passwordHash,
      provider: "LOCAL",
      age: 28,
      sex: "FEMALE",
      weightKg: 63,
      heightCm: 168,
      goal: "BUILD_MUSCLE",
      experienceLevel: "INTERMEDIATE",
      dailyCalorieGoal: 2100,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: {
      email: "bob@example.com",
      name: "Bob Martinez",
      passwordHash,
      provider: "LOCAL",
      age: 31,
      sex: "MALE",
      weightKg: 82,
      heightCm: 180,
      goal: "STRENGTH",
      experienceLevel: "ADVANCED",
      dailyCalorieGoal: 2800,
    },
  });

  const group = await prisma.group.upsert({
    where: { inviteCode: "DEMO1234" },
    update: {},
    create: {
      name: "Downtown Gym Crew",
      description: "Morning lifting squad",
      inviteCode: "DEMO1234",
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
    where: { id: "seed-plan-1" },
    update: {},
    create: {
      id: "seed-plan-1",
      name: "Push Pull Legs (Shared)",
      description: "A classic 3-day split shared with the whole crew.",
      createdById: alice.id,
      groupId: group.id,
      goal: "BUILD_MUSCLE",
      difficulty: "INTERMEDIATE",
      days: {
        create: [
          {
            name: "Day 1: Push",
            order: 0,
            exercises: {
              create: [
                { name: "Bench Press", muscleGroup: "Chest", sets: 4, reps: "6-10", order: 0 },
                { name: "Overhead Press", muscleGroup: "Shoulders", sets: 3, reps: "8-12", order: 1 },
              ],
            },
          },
          {
            name: "Day 2: Pull",
            order: 1,
            exercises: {
              create: [
                { name: "Deadlift", muscleGroup: "Back", sets: 3, reps: "5-8", order: 0 },
                { name: "Lat Pulldown", muscleGroup: "Back", sets: 3, reps: "10-12", order: 1 },
              ],
            },
          },
        ],
      },
    },
  });

  console.log("Seed complete. Demo accounts: alice@example.com / bob@example.com, password: Password123");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
