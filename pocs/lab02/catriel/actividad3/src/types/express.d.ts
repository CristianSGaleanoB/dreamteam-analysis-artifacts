import type { ApiKeyData } from './apiKey.types.js';

declare global {
  namespace Express {
    interface Request {
      apiKey?: ApiKeyData;
    }
  }
}
