import type { Scope } from './apikey.model.js';

export interface AuthGranted {
  ok: true;
  scope: Scope;
}

export interface AuthDenied {
  ok: false;
  status: 401 | 403;
  error: string;
}

export type AuthOutcome = AuthGranted | AuthDenied;