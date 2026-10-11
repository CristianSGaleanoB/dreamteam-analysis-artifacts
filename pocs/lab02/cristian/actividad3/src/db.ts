import { Db, MongoClient } from "mongodb";

import { ApiKeyRecord, SessionData, WebinarRepository } from "./types.js";

export class MongoWebinarRepository implements WebinarRepository {
  public constructor(private readonly db: Db) {}

  public async findApiKey(apiKey: string): Promise<ApiKeyRecord | null> {
    return this.db.collection<ApiKeyRecord>("apiKeys").findOne({ apiKey });
  }

  public async createApiKey(apiKey: ApiKeyRecord): Promise<void> {
    await this.db.collection<ApiKeyRecord>("apiKeys").insertOne(apiKey);
  }

  public async findSessionByAccessCode(accessCode: string): Promise<SessionData | null> {
    return this.db.collection<SessionData>("sessions").findOne({ accessCode });
  }

  public async listSessions(): Promise<SessionData[]> {
    return this.db.collection<SessionData>("sessions").find({}).toArray();
  }

  public async createSession(session: SessionData): Promise<boolean> {
    try {
      await this.db.collection<SessionData>("sessions").insertOne(session);
      return true;
    } catch (error) {
      if (error instanceof Error && error.message.includes("duplicate key")) return false;
      throw error;
    }
  }

  public async deleteSession(sessionId: string): Promise<boolean> {
    const result = await this.db.collection<SessionData>("sessions").deleteOne({ sessionId });
    return result.deletedCount === 1;
  }
}

export async function connectToDatabase(
  dbUrl: string,
): Promise<{ client: MongoClient; repository: WebinarRepository }> {
  const client = new MongoClient(dbUrl);
  await client.connect();
  const db = client.db();
  await db.collection("apiKeys").createIndex({ apiKey: 1 }, { unique: true });
  await db.collection("sessions").createIndex({ sessionId: 1 }, { unique: true });
  return { client, repository: new MongoWebinarRepository(db) };
}
