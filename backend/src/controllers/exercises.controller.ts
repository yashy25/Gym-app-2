import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";

export const listExercises = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const muscleGroup = typeof req.query.muscleGroup === "string" ? req.query.muscleGroup : undefined;

  const exercises = await prisma.exercise.findMany({
    where: {
      ...(search ? { name: { contains: search, mode: "insensitive" } } : {}),
      ...(muscleGroup ? { muscleGroup } : {}),
    },
    orderBy: { name: "asc" },
  });
  res.json({ exercises });
});
