import { ApiKeyModel } from "../models/apikey.model";
import { ApiKeyScope, CreateApiKeyResponse } from "../types/apikey.types";
import { generateApiKey, hashApiKey } from "../utils/api-key";

export async function createApiKey(
  scope: ApiKeyScope,
): Promise<CreateApiKeyResponse> {
  const apiKey = generateApiKey();

  await ApiKeyModel.create({
    keyHash: hashApiKey(apiKey),
    scope,
  });

  return {
    apiKey,
    scope,
  };
}

export async function findApiKeyScope(
  apiKey: string,
): Promise<ApiKeyScope | null> {
  const record = await ApiKeyModel.findOne({
    keyHash: hashApiKey(apiKey),
  }).lean();

  return record?.scope ?? null;
}
