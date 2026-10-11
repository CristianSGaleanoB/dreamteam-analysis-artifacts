import { createHash, randomBytes } from 'node:crypto';
import { ApiKeyModel, type ApiKeyResponse, type Scope } from '../models/apikey.model.js';

export const generateApiKey = (): string => randomBytes(32).toString('hex');

export const hashApiKey = (apiKey: string): string => createHash('sha256').update(apiKey).digest('hex');

export const issueApiKey = async (scope: Scope): Promise<ApiKeyResponse> => {
  const apiKey = generateApiKey();
  await ApiKeyModel.create({ keyHash: hashApiKey(apiKey), scope });
  return { apiKey, scope };
};

export const ensureAdminKey = async (): Promise<ApiKeyResponse | null> => (await ApiKeyModel.exists({ scope: 'admin' })) ? null : issueApiKey('admin');
