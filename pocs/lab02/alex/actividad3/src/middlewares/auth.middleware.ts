import type { RequestHandler } from 'express';
import { ApiKeyModel, type Scope } from '../models/apikey.model.js';
import type { AuthDenied, AuthOutcome } from '../models/auth.model.js';
import { hashApiKey } from '../utils/api-key.js';

const denied = (status: AuthDenied['status'], error: string): AuthDenied => ({
  ok: false,
  status,
  error,
});

const authenticate = async (
  apiKey: string | undefined,
  allowed: readonly Scope[],
): Promise<AuthOutcome> => {
  const record = apiKey ? await ApiKeyModel.findOne({ keyHash: hashApiKey(apiKey) }).lean() : null;

  return !apiKey? denied(401, 'Missing api-key header'): !record
      ? denied(401, 'Invalid api-key') : !allowed.includes(record.scope)
        ? denied(403, 'Insufficient permissions') : { ok: true, scope: record.scope };
};

export const requireScope = (...allowed: Scope[]): RequestHandler => async (req, res, next) => {
    const outcome = await authenticate(req.header('api-key'), allowed);

    if (!outcome.ok) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }

    res.locals.scope = outcome.scope;
    next();
  };
