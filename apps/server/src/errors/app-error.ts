import type { FieldError } from '@restaurant-pos/types';

export class AppError extends Error {
  readonly statusCode: number;
  readonly errors: FieldError[];
  readonly isOperational: boolean;
  readonly code?: string;

  constructor(
    message: string,
    statusCode = 500,
    errors: FieldError[] = [],
    code?: string,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace?.(this, this.constructor);
  }

  static badRequest(message: string, errors: FieldError[] = []) {
    return new AppError(message, 400, errors);
  }

  static unauthorized(message = 'Authentication required.') {
    return new AppError(message, 401);
  }

  static forbidden(message = 'You do not have permission to perform this action.') {
    return new AppError(message, 403);
  }

  static notFound(message = 'Resource not found.') {
    return new AppError(message, 404);
  }

  static conflict(message: string) {
    return new AppError(message, 409);
  }

  static validation(message = 'Validation failed.', errors: FieldError[] = []) {
    return new AppError(message, 422, errors);
  }

  static internal(message = 'Internal server error.') {
    return new AppError(message, 500);
  }
}
