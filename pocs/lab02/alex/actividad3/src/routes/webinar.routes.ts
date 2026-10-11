import { Router } from 'express';
import { createApiKey } from '../controllers/apikey.controller.js';
import { health } from '../controllers/health.controller.js';
import {
  createSession,
  deleteSession,
  getSessions,
} from '../controllers/session.controller.js';
import { requireScope } from '../middlewares/auth.middleware.js';

export const webinarRouter = Router();

webinarRouter.get('/health', health);
webinarRouter.get('/sessions', requireScope('standard', 'admin'), getSessions);
webinarRouter.post('/sessions', requireScope('admin'), createSession);
webinarRouter.delete('/sessions/:sessionId', requireScope('admin'), deleteSession);
webinarRouter.post('/apikeys', requireScope('admin'), createApiKey);