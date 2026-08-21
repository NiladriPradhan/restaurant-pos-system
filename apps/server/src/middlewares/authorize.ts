import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';

/**
 * Middleware to restrict access to specific roles.
 * Must be used AFTER the authenticate middleware.
 *
 * @param allowedRoles Array of role names that are allowed to access the route
 */
export function authorize(...allowedRoles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(AppError.unauthorized('User not authenticated.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(AppError.forbidden('Access denied. You do not have the required permissions.'));
    }

    next();
  };
}
