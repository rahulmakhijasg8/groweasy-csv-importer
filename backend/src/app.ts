import cors from 'cors';
import express, { Application } from 'express';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import importRoutes from './routes/import.routes';

export function createApp(): Application {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json());

  // Health check — useful for deployment platforms
  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'groweasy-csv-importer',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', importRoutes);

  // These two must be last
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}