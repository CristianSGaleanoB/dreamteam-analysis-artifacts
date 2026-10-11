export type ApiKeyScope = "standard" | "admin";

export interface ApiKeyRecord {
  apiKey: string;
  scope: ApiKeyScope;
}

export interface SessionData {
  sessionId: string;
  accessCode: string;
  description: string;
  url: string;
}

export interface WebinarRepository {
  findApiKey(apiKey: string): Promise<ApiKeyRecord | null>;
  createApiKey(apiKey: ApiKeyRecord): Promise<void>;
  findSessionByAccessCode(accessCode: string): Promise<SessionData | null>;
  listSessions(): Promise<SessionData[]>;
  createSession(session: SessionData): Promise<boolean>;
  deleteSession(sessionId: string): Promise<boolean>;
}
