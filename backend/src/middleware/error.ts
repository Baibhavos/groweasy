import type { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';

interface HttpError extends Error {
  status?: number;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    res.status(status).json({ error: err.message });
    return;
  }

  const error = err as HttpError;
  const status = typeof error.status === 'number' ? error.status : 500;
  const message = error.message || "Internal server error";

  if (status >= 500) {
    console.error('[error]', error);
  }
  res.status(status).json({ error: message });
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Not found' });
}
