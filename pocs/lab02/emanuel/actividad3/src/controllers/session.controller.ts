import { RequestHandler } from "express";
import {
  createSession,
  deleteSession,
  findSessionByAccessToken,
  listSessions,
} from "../services/session.service";
import { validateCreateSession } from "../utils/session-validation";

export const createSessionController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const data = validateCreateSession(req.body);

    if (!data) {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid session data",
        },
      });
      return;
    }

    const result = await createSession(data);

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const listSessionsController: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const sessions = await listSessions();
    res.status(200).json(sessions);
  } catch (error) {
    next(error);
  }
};

export const deleteSessionController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const sessionId = req.params.sessionId;

    if (typeof sessionId !== "string" || !sessionId.trim()) {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid session ID",
        },
      });
      return;
    }

    const deleted = await deleteSession(sessionId);

    if (!deleted) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND",
          message: "Session not found",
        },
      });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const getSessionsController: RequestHandler = async (req, res, next) => {
  try {
    const { accessToken } = req.query;

    if (accessToken === undefined) {
      const sessions = await listSessions();

      res.status(200).json(sessions);
      return;
    }

    if (
      typeof accessToken !== "string" ||
      !/^[a-f0-9]{64}$/.test(accessToken)
    ) {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid access token",
        },
      });
      return;
    }

    const session = await findSessionByAccessToken(accessToken);

    if (!session) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND",
          message: "Session not found",
        },
      });
      return;
    }

    res.status(200).json(session);
  } catch (error) {
    next(error);
  }
};
