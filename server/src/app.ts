import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth.routes';
import usersRoutes from './routes/users.routes';
import plansRoutes from './routes/plans.routes';
import logsRoutes from './routes/logs.routes';
import aiRoutes from './routes/ai.routes';
import caloriesRoutes from './routes/calories.routes';
import healthRoutes from './routes/health.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.clientUrl, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  app.get('/api/status', (_req, res) => res.json({ status: 'ok' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/users', usersRoutes);
  app.use('/api/plans', plansRoutes);
  app.use('/api/logs', logsRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/calories', caloriesRoutes);
  app.use('/api/health', healthRoutes);

  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  app.use(errorHandler);

  return app;
}
