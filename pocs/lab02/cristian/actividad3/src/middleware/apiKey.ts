import { NextFunction, Request, Response } from "express";

import { ApiKeyRecord, ApiKeyScope, WebinarRepository } from "../types.js";

declare global {
  namespace Express {
    interface Request {
      authenticatedApiKey?: ApiKeyRecord;
    }
  }
}

export function requireApiKey(repository: WebinarRepository) {
  return async (request: Request, response: Response, next: NextFunction): Promise<void> => {
    const apiKey = request.header("api-key");
    if (!apiKey) {
      response.status(401).json({ error: "Missing or invalid api-key" });
      return;
    }

    const record = await repository.findApiKey(apiKey);
    if (!record) {
      response.status(401).json({ error: "Missing or invalid api-key" });
      return;
    }

    request.authenticatedApiKey = record;
    next();
  };
}

export function requireScope(...allowedScopes: ApiKeyScope[]) {
  return (request: Request, response: Response, next: NextFunction): void => {
    if (
      !request.authenticatedApiKey ||
      !allowedScopes.includes(request.authenticatedApiKey.scope)
    ) {
      response.status(403).json({ error: "Insufficient API key scope" });
      return;
    }
    next();
  };
}
