import { ApiKeyRecord, SessionData, WebinarRepository } from "./types.js";

export class MemoryWebinarRepository implements WebinarRepository {
  private readonly apiKeys = new Map<string, ApiKeyRecord>();
  private readonly sessions = new Map<string, SessionData>();

  public constructor(apiKeys: ApiKeyRecord[] = []) {
    apiKeys.forEach((apiKey) => this.apiKeys.set(apiKey.apiKey, apiKey));
  }

  public async findApiKey(apiKey: string): Promise<ApiKeyRecord | null> {
    return this.apiKeys.get(apiKey) ?? null;
  }

  public async createApiKey(apiKey: ApiKeyRecord): Promise<void> {
    this.apiKeys.set(apiKey.apiKey, apiKey);
  }

  public async findSessionByAccessCode(accessCode: string): Promise<SessionData | null> {
    return [...this.sessions.values()].find((session) => session.accessCode === accessCode) ?? null;
  }

  public async listSessions(): Promise<SessionData[]> {
    return [...this.sessions.values()];
  }

  public async createSession(session: SessionData): Promise<boolean> {
    if (this.sessions.has(session.sessionId)) return false;
    this.sessions.set(session.sessionId, session);
    return true;
  }

  public async deleteSession(sessionId: string): Promise<boolean> {
    return this.sessions.delete(sessionId);
  }
}
