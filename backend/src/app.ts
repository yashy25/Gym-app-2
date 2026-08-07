import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

import authRoutes from "./routes/auth.routes";
import usersRoutes from "./routes/users.routes";
import friendsRoutes from "./routes/friends.routes";
import groupsRoutes from "./routes/groups.routes";
import plansRoutes from "./routes/plans.routes";
import checkinsRoutes from "./routes/checkins.routes";
import logsRoutes from "./routes/logs.routes";
import aiRoutes from "./routes/ai.routes";
import nutritionRoutes from "./routes/nutrition.routes";
import healthRoutes from "./routes/health.routes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  if (env.nodeEnv !== "test") {
    app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
  }

  app.get("/api/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

  app.use("/api/auth", authRoutes);
  app.use("/api/users", usersRoutes);
  app.use("/api/friends", friendsRoutes);
  app.use("/api/groups", groupsRoutes);
  app.use("/api/plans", plansRoutes);
  app.use("/api/checkins", checkinsRoutes);
  app.use("/api/logs", logsRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/nutrition", nutritionRoutes);
  app.use("/api/health-sync", healthRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
