import { randomUUID } from "node:crypto";

import { Router } from "express";

import { requireScope } from "../middleware/apiKey.js";
import { ApiKeyScope, WebinarRepository } from "../types.js";

function isApiKeyScope(value: unknown): value is ApiKeyScope {
  return value === "standard" || value === "admin";
}

export function createApiKeysRouter(repository: WebinarRepository): Router {
  const router = Router();

  router.post("/apikeys", requireScope("admin"), async (request, response) => {
    if (!isApiKeyScope(request.body?.scope)) {
      response.status(400).json({ error: "scope must be standard or admin" });
      return;
    }
    const apiKey = randomUUID();
    await repository.createApiKey({ apiKey, scope: request.body.scope });
    response.status(201).json({ apiKey, scope: request.body.scope });
  });

  return router;
}
