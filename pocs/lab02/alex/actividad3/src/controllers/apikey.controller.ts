import { SCOPES } from '../models/apikey.model.js';
import { issueApiKey } from '../utils/api-key.js';
import { badRequest, created, handle } from '../utils/http.js';
import { isCreateApiKeyInput } from '../utils/validators.js';

export const createApiKey = handle(async (req) =>
  isCreateApiKeyInput(req.body) ? created(await issueApiKey(req.body.scope)) : badRequest(`scope debe ser uno de: ${SCOPES.join(', ')}`),
);