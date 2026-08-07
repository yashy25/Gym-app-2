import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env, isProduction } from "./config/env";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler";

import authRoutes from "./routes/auth.routes";
import usersRoutes from "./routes/users.routes";
import groupsRoutes from "./routes/groups.routes";
import exercisesRoutes from "./routes/exercises.routes";
import workoutsRoutes from "./routes/workouts.routes";
import checkinsRoutes from "./routes/checkins.routes";
import aiRoutes from "./routes/ai.routes";
import nutritionRoutes from "./routes/nutrition.routes";
import healthRoutes from "./routes/health.routes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.clientUrl, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(morgan(isProduction ? "combined" : "dev"));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.use("/api/auth", authRoutes);
  app.use("/api/users", usersRoutes);
  app.use("/api/groups", groupsRoutes);
  app.use("/api/exercises", exercisesRoutes);
  app.use("/api/workouts", workoutsRoutes);
  app.use("/api/check-ins", checkinsRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/nutrition", nutritionRoutes);
  app.use("/api/health", healthRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
