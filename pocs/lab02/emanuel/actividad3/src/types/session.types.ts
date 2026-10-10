export interface SessionData {
  sessionId: string;
  accessCode: string;
  description: string;
  url: string;
}

export type CreateSessionDto = Omit<SessionData, "sessionId">;
