import { Request, Response, Router } from "express";

import { requireScope } from "../middleware/apiKey.js";
import { SessionData, WebinarRepository } from "../types.js";

function isSessionData(value: unknown): value is SessionData {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return ["sessionId", "accessCode", "description", "url"].every(
    (field) => typeof candidate[field] === "string" && candidate[field].trim().length > 0,
  );
}

export function createSessionsRouter(repository: WebinarRepository): Router {
  const router = Router();

  router.get("/sessions", async (request: Request, response: Response) => {
    const accessToken = request.query.accessToken;
    if (typeof accessToken === "string") {
      if (
        request.authenticatedApiKey?.scope !== "standard" &&
        request.authenticatedApiKey?.scope !== "admin"
      ) {
        response.status(403).json({ error: "Insufficient API key scope" });
        return;
      }
      const session = await repository.findSessionByAccessCode(accessToken);
      if (!session) {
        response.status(404).json({ error: "Session not found" });
        return;
      }
      response.json(session);
      return;
    }

    if (request.authenticatedApiKey?.scope !== "admin") {
      response.status(403).json({ error: "Insufficient API key scope" });
      return;
    }
    response.json(await repository.listSessions());
  });

  router.post("/sessions", requireScope("admin"), async (request, response) => {
    if (!isSessionData(request.body)) {
      response
        .status(400)
        .json({ error: "sessionId, accessCode, description and url are required" });
      return;
    }
    const created = await repository.createSession(request.body);
    if (!created) {
      response.status(409).json({ error: "sessionId already exists" });
      return;
    }
    response.status(201).json(request.body);
  });

  router.delete("/sessions/:sessionId", requireScope("admin"), async (request, response) => {
    const sessionId = request.params.sessionId;
    if (typeof sessionId !== "string") {
      response.status(400).json({ error: "sessionId must be a string" });
      return;
    }
    const deleted = await repository.deleteSession(sessionId);
    if (!deleted) {
      response.status(404).json({ error: "Session not found" });
      return;
    }
    response.status(204).send();
  });

  return router;
}
