import type { Request, Response, NextFunction } from 'express';

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found',
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const errorMessage = err instanceof Error ? err.message : 'Internal Server Error';
  res.status(500).json({
    error: 'Internal Server Error',
    message: errorMessage,
  });
}
