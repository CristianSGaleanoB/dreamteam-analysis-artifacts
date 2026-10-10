import { SessionData } from "./session.types";

export interface SessionRecord extends SessionData {
  accessTokenHash: string;
  createdAt: Date;
}

export interface CreatedSessionResponse {
  session: SessionData;
  accessToken: string;
}
