import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import type { FieldError } from '@restaurant-pos/types';
import { AppError } from '../errors/app-error.js';
import { sendError } from '../utils/api-response.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

function formatZodErrors(error: ZodError): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
}

function resolveError(error: unknown): {
  statusCode: number;
  message: string;
  errors: FieldError[];
} {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      message: error.message,
      errors: error.errors,
    };
  }

  if (error instanceof ZodError) {
    return {
      statusCode: 422,
      message: 'Validation failed.',
      errors: formatZodErrors(error),
    };
  }

  if (error instanceof mongoose.Error.CastError) {
    return {
      statusCode: 400,
      message: 'Invalid resource identifier.',
      errors: [],
    };
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const errors: FieldError[] = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));

    return {
      statusCode: 422,
      message: 'Validation failed.',
      errors,
    };
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  ) {
    return {
      statusCode: 409,
      message: 'Duplicate resource already exists.',
      errors: [],
    };
  }

  return {
    statusCode: 500,
    message: 'Internal server error.',
    errors: [],
  };
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const resolved = resolveError(error);

  if (resolved.statusCode >= 500) {
    logger.error('Unhandled server error', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: env.NODE_ENV === 'development' && error instanceof Error ? error.stack : undefined,
    });
  } else {
    logger.warn(resolved.message, { statusCode: resolved.statusCode, errors: resolved.errors });
  }

  const clientMessage =
    resolved.statusCode >= 500 && env.NODE_ENV === 'production'
      ? 'Internal server error.'
      : resolved.message;

  sendError(res, clientMessage, resolved.statusCode, resolved.errors);
}
