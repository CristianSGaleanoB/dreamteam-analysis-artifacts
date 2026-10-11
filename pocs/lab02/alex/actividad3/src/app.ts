import express, { type ErrorRequestHandler } from 'express';
import { webinarRouter } from './routes/webinar.routes.js';
import { isRecord } from './utils/validators.js';

const app = express();

app.use(express.json());
app.use('/webinar', webinarRouter);

const toStatus = (err: unknown): number =>
  isRecord(err) && typeof err.status === 'number' && err.status < 500 ? err.status : 500;

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = toStatus(err);

  if (status === 500) {
    console.error(err);
  }

  res.status(status).json({ error: status === 500 ? 'Internal server error' : 'Invalid request' });
};

app.use(errorHandler);

export default app;
