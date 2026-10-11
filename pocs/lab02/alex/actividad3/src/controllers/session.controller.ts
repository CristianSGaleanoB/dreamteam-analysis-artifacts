import { randomBytes, randomUUID } from 'node:crypto';
import {
  SessionModel,
  type CreateSessionInput,
  type SessionData,
} from '../models/session.model.js';
import type { HttpResult } from '../models/http.model.js';
import {
  badRequest,
  created,
  forbidden,
  handle,
  noContent,
  notFound,
  ok,
} from '../utils/http.js';
import { isCreateSessionInput, isNonEmptyString } from '../utils/validators.js';

const buildSession = ({ accessCode, description, url }: CreateSessionInput): SessionData => ({
  sessionId: randomUUID(),
  accessToken: randomBytes(24).toString('hex'),
  accessCode,
  description,
  url,
});

const toResult = <T>(document: T | null): HttpResult =>
  document ? ok(document) : notFound('Session not found');

const findByAccessToken = async (accessToken: unknown): Promise<HttpResult> =>
  isNonEmptyString(accessToken)? toResult(await SessionModel.findOne({ accessToken }).lean()) : badRequest('Invalid accessToken');

const listAll = async (): Promise<HttpResult> => ok(await SessionModel.find().lean());

export const createSession = handle(async (req) =>
  isCreateSessionInput(req.body) ? created(await SessionModel.create(buildSession(req.body))) : badRequest('accessCode, description and url are required'),
);

export const getSessions = handle((req, res) =>
  req.query.accessToken !== undefined ? findByAccessToken(req.query.accessToken) : res.locals.scope === 'admin'
      ? listAll() : forbidden('Insufficient permissions'),
);

export const deleteSession = handle(async (req) => {
  const { deletedCount } = await SessionModel.deleteOne({
    sessionId: String(req.params.sessionId),
  });

  return deletedCount > 0 ? noContent : notFound('Session not found');
});
