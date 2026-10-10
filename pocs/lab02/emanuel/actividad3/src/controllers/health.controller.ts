import { RequestHandler } from "express";
import mongoose from "mongoose";

export const healthController: RequestHandler = (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  if (!databaseConnected) {
    res.status(503).json({
      status: "unhealthy",
      database: "disconnected",
    });
    return;
  }

  res.status(200).json({
    status: "ok",
    database: "connected",
  });
};
