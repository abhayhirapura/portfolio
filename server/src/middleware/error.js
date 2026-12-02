import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';

export function notFound(req, res) {
  res.status(404).json({ message: 'Not found' });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ZodError) {
    return res.status(422).json({
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      errors: error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    });
  }

  if (Array.isArray(error?.issues)) {
    return res.status(422).json({
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      errors: error.issues,
    });
  }

  if (error?.code === 11000) {
    return res.status(409).json({ message: 'That record already exists.', code: 'DUPLICATE' });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(422).json({ message: 'Validation failed', code: 'VALIDATION_ERROR' });
  }

  if (error?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'File is too large.', code: 'FILE_TOO_LARGE' });
  }

  const status = error.status || 500;
  if (status >= 500) logger.safeError('Unhandled request error', error);

  res.status(status).json({
    message: status >= 500 && config.isProduction ? 'Something went wrong.' : error.message || 'Request failed',
    code: error.code || 'INTERNAL_ERROR',
  });
}
