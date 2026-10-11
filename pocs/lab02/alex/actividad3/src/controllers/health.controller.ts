import { handle, ok } from '../utils/http.js';

export const health = handle(() => ok({ status: 'ok', uptime: process.uptime() }));