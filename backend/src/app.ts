import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

import authRoutes from "./routes/auth.routes";
import usersRoutes from "./routes/users.routes";
import groupsRoutes from "./routes/groups.routes";
import workoutPlansRoutes from "./routes/workoutPlans.routes";
import workoutLogsRoutes from "./routes/workoutLogs.routes";
import caloriesRoutes from "./routes/calories.routes";
import healthRoutes, { webhookRouter } from "./routes/health.routes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.clientUrl, credentials: true }));
  app.use(express.json({ limit: "2mb" }));
  if (env.nodeEnv !== "test") {
    app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
  }

  app.get("/api/health-check", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/users", usersRoutes);
  app.use("/api/groups", groupsRoutes);
  app.use("/api/workout-plans", workoutPlansRoutes);
  app.use("/api/workout-logs", workoutLogsRoutes);
  app.use("/api/calories", caloriesRoutes);
  app.use("/api/health", healthRoutes);
  app.use("/api/health/apple/webhook", webhookRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
