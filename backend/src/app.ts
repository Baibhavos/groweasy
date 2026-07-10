import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import { env, isAiConfigured } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import importRoutes from './routes/import.route.js';

export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: env.allowedOrigins.length ? env.allowedOrigins : true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', aiConfigured: isAiConfigured, model: env.geminiModel });
  });

  app.use('/api', importRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
