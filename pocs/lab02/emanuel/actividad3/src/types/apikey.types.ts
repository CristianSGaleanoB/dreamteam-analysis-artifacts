export type ApiKeyScope = "standard" | "admin";

export interface ApiKeyData {
  keyHash: string;
  scope: ApiKeyScope;
  createdAt: Date;
}

export interface CreateApiKeyDto {
  scope: ApiKeyScope;
}

export interface CreateApiKeyResponse {
  apiKey: string;
  scope: ApiKeyScope;
}
