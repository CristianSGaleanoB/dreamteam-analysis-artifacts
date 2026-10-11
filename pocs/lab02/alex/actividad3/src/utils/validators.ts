import { SCOPES, type CreateApiKeyInput, type Scope } from '../models/apikey.model.js';
import type { CreateSessionInput } from '../models/session.model.js';

const SESSION_INPUT_FIELDS: readonly (keyof CreateSessionInput)[] = [
  'accessCode',
  'description',
  'url',
];

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isScope = (value: unknown): value is Scope => SCOPES.some((scope) => scope === value);

export const isCreateSessionInput = (body: unknown): body is CreateSessionInput =>
  isRecord(body) && SESSION_INPUT_FIELDS.every((field) => isNonEmptyString(body[field]));

export const isCreateApiKeyInput = (body: unknown): body is CreateApiKeyInput =>
  isRecord(body) && isScope(body.scope);
