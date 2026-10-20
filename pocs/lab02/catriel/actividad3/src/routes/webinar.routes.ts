import { Router, type Request, type Response } from 'express';
import { createSession, deleteSession, getSessions } from '../controllers/session.controller.js';
import { createApiKey } from '../controllers/apiKey.controller.js';
import { authenticateApiKey, requireScope } from '../middlewares/auth.middleware.js';

export const webinarRouter: Router = Router();

webinarRouter.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

webinarRouter.use(authenticateApiKey);

webinarRouter.get('/sessions', getSessions);
webinarRouter.post('/sessions', requireScope(['admin']), createSession);
webinarRouter.delete('/sessions/:sessionId', requireScope(['admin']), deleteSession);
webinarRouter.post('/apikeys', requireScope(['admin']), createApiKey);
