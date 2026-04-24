import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import { env } from './config/env.js';
import { authenticate } from './middlewares/authenticate.js';
import { errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import budgetCategoryRoutes from './routes/budgetCategoryRoutes.js';
import budgetItemRoutes from './routes/budgetItemRoutes.js';
import budgetYearRoutes from './routes/budgetYearRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);

  app.use('/api', authenticate);
  app.use('/api/budget-years', budgetYearRoutes);
  app.use('/api', budgetCategoryRoutes);
  app.use('/api', budgetItemRoutes);
  app.use('/api', settingsRoutes);

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: 'Route not found'
    });
  });

  app.use(errorHandler);

  return app;
}
