export type ApiKeyScope = 'standard' | 'admin';

export interface ApiKeyData {
  apiKey: string;
  scope: ApiKeyScope;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateApiKeyDTO {
  apiKey?: string;
  scope: ApiKeyScope;
}
