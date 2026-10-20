import type { Request, Response, NextFunction } from 'express';
import { SessionModel } from '../models/session.model.js';
import type { CreateSessionDTO } from '../types/session.types.js';

export async function getSessions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rawAccessToken = req.query.accessToken ?? req.query.accessCode;
    const accessToken = typeof rawAccessToken === 'string' ? rawAccessToken.trim() : undefined;

    if (accessToken) {
      const session = await SessionModel.findOne({
        $or: [{ accessCode: accessToken }, { 'netcode.accessToken': accessToken }],
      });

      if (!session) {
        res.status(404).json({
          error: 'Not Found',
          message: 'No session found matching the provided access token',
        });
        return;
      }

      res.status(200).json(session);
      return;
    }

    if (req.apiKey?.scope !== 'admin') {
      res.status(403).json({
        error: 'Forbidden',
        message:
          'Admin scope required to list all sessions. Provide an accessToken query parameter to retrieve a specific session.',
      });
      return;
    }

    const sessions = await SessionModel.find();
    res.status(200).json(sessions);
  } catch (error) {
    next(error);
  }
}

export async function createSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as Partial<CreateSessionDTO>;
    const { sessionId, accessCode, description, url, video, scene, netcode } = body;

    const missingFields: string[] = [];
    if (!sessionId || typeof sessionId !== 'string' || !sessionId.trim()) {
      missingFields.push('sessionId');
    }
    if (!accessCode || typeof accessCode !== 'string' || !accessCode.trim()) {
      missingFields.push('accessCode');
    }
    if (!description || typeof description !== 'string' || !description.trim()) {
      missingFields.push('description');
    }
    if (!url || typeof url !== 'string' || !url.trim()) {
      missingFields.push('url');
    }

    if (missingFields.length > 0) {
      res.status(400).json({
        error: 'Bad Request',
        message: `Missing required fields: ${missingFields.join(', ')}`,
      });
      return;
    }

    const existing = await SessionModel.findOne({ sessionId: sessionId!.trim() });
    if (existing) {
      res.status(409).json({
        error: 'Conflict',
        message: `Session with id '${sessionId}' already exists`,
      });
      return;
    }

    const created = await SessionModel.create({
      sessionId: sessionId!.trim(),
      accessCode: accessCode!.trim(),
      description: description!.trim(),
      url: url!.trim(),
      ...(video ? { video } : {}),
      ...(scene ? { scene } : {}),
      ...(netcode ? { netcode } : {}),
    });

    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
}

export async function deleteSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rawSessionId = req.params.sessionId;
    const sessionId = typeof rawSessionId === 'string' ? rawSessionId.trim() : '';

    if (!sessionId) {
      res.status(400).json({
        error: 'Bad Request',
        message: 'SessionId parameter is required',
      });
      return;
    }

    const deleted = await SessionModel.findOneAndDelete({ sessionId });
    if (!deleted) {
      res.status(404).json({
        error: 'Not Found',
        message: `Session with id '${sessionId}' was not found`,
      });
      return;
    }

    res.status(200).json({
      message: 'Session deleted successfully',
      sessionId,
    });
  } catch (error) {
    next(error);
  }
}
