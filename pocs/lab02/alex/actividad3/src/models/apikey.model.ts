import { Schema, model } from 'mongoose';

export const SCOPES = ['standard', 'admin'] as const;

export type Scope = (typeof SCOPES)[number];

export interface ApiKey {
  keyHash: string;
  scope: Scope;
}

export interface CreateApiKeyInput {
  scope: Scope;
}

export interface ApiKeyResponse {
  apiKey: string;
  scope: Scope;
}

const apiKeySchema = new Schema<ApiKey>(
  {
    keyHash: { type: String, required: true, unique: true },
    scope: { type: String, enum: [...SCOPES], required: true },
  },
  { timestamps: true, versionKey: false },
);

export const ApiKeyModel = model<ApiKey>('ApiKey', apiKeySchema);