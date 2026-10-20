import type { Request, Response, NextFunction } from 'express';
import { ApiKeyModel } from '../models/apiKey.model.js';
import type { ApiKeyScope } from '../types/apiKey.types.js';

export async function authenticateApiKey(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const rawKey = req.headers['api-key'];

  if (!rawKey) {
    res.status(401).json({
      error: 'Unauthorized',
      message: "Mandatory header 'api-key' is missing",
    });
    return;
  }

  const keyString = (Array.isArray(rawKey) ? rawKey[0] : rawKey)?.trim();
  if (!keyString) {
    res.status(401).json({
      error: 'Unauthorized',
      message: "Header 'api-key' cannot be empty",
    });
    return;
  }

  try {
    const keyDoc = await ApiKeyModel.findOne({ apiKey: keyString }).lean();
    if (!keyDoc) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid API key',
      });
      return;
    }

    req.apiKey = {
      apiKey: keyDoc.apiKey,
      scope: keyDoc.scope,
      createdAt: keyDoc.createdAt,
      updatedAt: keyDoc.updatedAt,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function requireScope(allowedScopes: ApiKeyScope[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.apiKey || !allowedScopes.includes(req.apiKey.scope)) {
      res.status(403).json({
        error: 'Forbidden',
        message: `Insufficient permissions. Allowed scopes: ${allowedScopes.join(', ')}`,
      });
      return;
    }
    next();
  };
}
