import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Not found' });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    logger.warn(`AppError ${err.statusCode}: ${err.message}`);
    res.status(err.statusCode).json({ error: err.message, details: err.details });
    return;
  }

  // Multer file size error
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as Record<string, unknown>).code === 'LIMIT_FILE_SIZE'
  ) {
    res.status(400).json({ error: `File exceeds the ${env.MAX_FILE_SIZE_MB}MB limit` });
    return;
  }

  logger.error('Unhandled error', err);
  res.status(500).json({ error: 'Internal server error' });
}