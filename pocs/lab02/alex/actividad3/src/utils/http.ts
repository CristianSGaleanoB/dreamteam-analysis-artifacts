import type { Request, RequestHandler, Response } from 'express';
import type { ApiError, HttpResult } from '../models/http.model.js';

type Handler = (req: Request, res: Response) => HttpResult | Promise<HttpResult>;

export const ok = (body: unknown): HttpResult => ({ status: 200, body });
export const created = (body: unknown): HttpResult => ({ status: 201, body });
export const noContent: HttpResult = { status: 204 };

const failure = (status: number) => (error: string): HttpResult => ({ status, body: { error } satisfies ApiError });

export const badRequest = failure(400);
export const forbidden = failure(403);
export const notFound = failure(404);

export const handle =
  (handler: Handler): RequestHandler =>
  async (req, res) => {
    const { status, body } = await handler(req, res);
    res.status(status).send(body);
  };