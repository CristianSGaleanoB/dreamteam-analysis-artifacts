import { Schema, model } from 'mongoose';

export interface SessionData {
  sessionId: string;
  accessToken: string;
  accessCode: string;
  description: string;
  url: string;
}

export interface CreateSessionInput {
  accessCode: string;
  description: string;
  url: string;
}

const sessionSchema = new Schema<SessionData>(
  {
    sessionId: { type: String, required: true, unique: true },
    accessToken: { type: String, required: true, unique: true },
    accessCode: { type: String, required: true },
    description: { type: String, required: true },
    url: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);

export const SessionModel = model<SessionData>('Session', sessionSchema);