import express from "express";

import { MemoryWebinarRepository } from "./memoryRepository.js";
import { requireApiKey } from "./middleware/apiKey.js";
import { createApiKeysRouter } from "./routes/apikeys.js";
import { createHealthRouter } from "./routes/health.js";
import { createSessionsRouter } from "./routes/sessions.js";
import { ApiKeyRecord, WebinarRepository } from "./types.js";

export interface AppOptions {
  repository?: WebinarRepository;
  apiKeys?: ApiKeyRecord[];
}

export function createApp(options: AppOptions = {}) {
  const repository = options.repository ?? new MemoryWebinarRepository(options.apiKeys);
  const app = express();
  app.use(express.json());

  const webinarRouter = express.Router();
  webinarRouter.use(createHealthRouter());
  webinarRouter.use(requireApiKey(repository));
  webinarRouter.use(createSessionsRouter(repository));
  webinarRouter.use(createApiKeysRouter(repository));

  app.use("/webinar", webinarRouter);
  return app;
}
