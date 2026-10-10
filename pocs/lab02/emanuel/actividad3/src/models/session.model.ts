import { Schema, model } from "mongoose";
import type { SessionRecord } from "../types/session-record.types";

const sessionSchema = new Schema<SessionRecord>({
  sessionId: {
    type: String,
    required: true,
    unique: true,
  },
  accessCode: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  url: {
    type: String,
    required: true,
  },
  accessTokenHash: {
    type: String,
    required: true,
    unique: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const SessionModel = model<SessionRecord>("Session", sessionSchema);
