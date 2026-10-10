import { createHash, randomBytes, randomUUID } from "node:crypto";
import { CreatedSessionResponse } from "../types/session-record.types";
import { CreateSessionDto, SessionData } from "../types/session.types";
import { SessionModel } from "../models/session.model";

function toSessionData(record: SessionData): SessionData {
  return {
    sessionId: record.sessionId,
    accessCode: record.accessCode,
    description: record.description,
    url: record.url,
  };
}

export async function createSession(
  data: CreateSessionDto,
): Promise<CreatedSessionResponse> {
  const sessionId = randomUUID();

  const accessToken = randomBytes(32).toString("hex");

  const accessTokenHash = createHash("sha256")
    .update(accessToken)
    .digest("hex");

  const session = await SessionModel.create({
    sessionId,
    accessCode: data.accessCode,
    description: data.description,
    url: data.url,
    accessTokenHash,
  });

  return {
    session: toSessionData(session),
    accessToken,
  };
}

export async function listSessions(): Promise<SessionData[]> {
  const sessions = await SessionModel.find().sort({ createdAt: -1 }).lean();

  return sessions.map(toSessionData);
}

export async function deleteSession(sessionId: string): Promise<boolean> {
  const result = await SessionModel.deleteOne({ sessionId });

  return result.deletedCount === 1;
}

export async function findSessionByAccessToken(
  accessToken: string,
): Promise<SessionData | null> {
  const accessTokenHash = createHash("sha256")
    .update(accessToken)
    .digest("hex");

  const session = await SessionModel.findOne({
    accessTokenHash,
  }).lean();

  if (!session) {
    return null;
  }

  return toSessionData(session);
}
