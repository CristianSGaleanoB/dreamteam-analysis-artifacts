import { RequestHandler, Response } from "express";
import { ApiKeyScope } from "../types/apikey.types";
import { findApiKeyScope } from "../services/apikey.service";

function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
): void {
  res.status(status).json({
    error: { code, message },
  });
}

async function authenticateApiKey(
  req: Parameters<RequestHandler>[0],
  res: Response,
): Promise<ApiKeyScope | null> {
  const apiKey = req.header("api-key");

  if (!apiKey) {
    sendError(res, 401, "UNAUTHORIZED", "API key is required");
    return null;
  }

  const scope = await findApiKeyScope(apiKey);

  if (!scope) {
    sendError(res, 401, "UNAUTHORIZED", "Invalid API key");
    return null;
  }

  return scope;
}

export function requireApiKey(requiredScope: ApiKeyScope): RequestHandler {
  return async (req, res, next) => {
    try {
      const scope = await authenticateApiKey(req, res);
      if (!scope) return;

      if (requiredScope === "admin" && scope !== "admin") {
        sendError(res, 403, "FORBIDDEN", "Insufficient permissions");
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

export const requireSessionAccess: RequestHandler = async (req, res, next) => {
  try {
    const scope = await authenticateApiKey(req, res);
    if (!scope) return;

    if (req.query.accessToken === undefined && scope !== "admin") {
      sendError(res, 403, "FORBIDDEN", "Insufficient permissions");
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
};
