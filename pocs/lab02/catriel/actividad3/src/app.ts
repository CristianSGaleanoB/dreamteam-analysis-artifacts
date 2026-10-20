import express, { type Express } from 'express';
import { webinarRouter } from './routes/webinar.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.middleware.js';

export function createApp(): Express {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use('/webinar', webinarRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
