import { Router } from "express";
import {
  requireApiKey,
  requireSessionAccess,
} from "../middlewares/auth.middleware";
import { createApiKeyController } from "../controllers/apikey.controller";
import {
  createSessionController,
  deleteSessionController,
  getSessionsController,
} from "../controllers/session.controller";
import { healthController } from "../controllers/health.controller";

const router = Router();

router.get("/health", healthController);

router.post("/apikeys", requireApiKey("admin"), createApiKeyController);

router.post("/sessions", requireApiKey("admin"), createSessionController);

router.get("/sessions", requireSessionAccess, getSessionsController);

router.delete(
  "/sessions/:sessionId",
  requireApiKey("admin"),
  deleteSessionController,
);

export default router;
