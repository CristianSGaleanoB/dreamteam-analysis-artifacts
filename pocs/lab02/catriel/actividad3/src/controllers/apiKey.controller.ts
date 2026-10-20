import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { ApiKeyModel } from '../models/apiKey.model.js';
import type { CreateApiKeyDTO } from '../types/apiKey.types.js';

export async function createApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as Partial<CreateApiKeyDTO>;
    const { apiKey, scope } = body;

    if (!scope || !['standard', 'admin'].includes(scope)) {
      res.status(400).json({
        error: 'Bad Request',
        message: "Field 'scope' must be either 'standard' or 'admin'",
      });
      return;
    }

    const resolvedApiKey =
      apiKey && typeof apiKey === 'string' && apiKey.trim()
        ? apiKey.trim()
        : `key_${crypto.randomBytes(16).toString('hex')}`;

    const existing = await ApiKeyModel.findOne({ apiKey: resolvedApiKey });
    if (existing) {
      res.status(409).json({
        error: 'Conflict',
        message: 'The specified API key already exists',
      });
      return;
    }

    const created = await ApiKeyModel.create({
      apiKey: resolvedApiKey,
      scope,
    });

    res.status(201).json({
      apiKey: created.apiKey,
      scope: created.scope,
    });
  } catch (error) {
    next(error);
  }
}
