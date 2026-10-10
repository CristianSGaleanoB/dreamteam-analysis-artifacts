import { RequestHandler } from "express";
import { createApiKey } from "../services/apikey.service";
import { ApiKeyScope } from "../types/apikey.types";

export const createApiKeyController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { scope } = req.body ?? {};

    if (scope !== "standard" && scope !== "admin") {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Scope must be standard or admin",
        },
      });
      return;
    }

    const result = await createApiKey(scope as ApiKeyScope);

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};
