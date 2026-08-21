import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';
import type { PermissionType } from '@restaurant-pos/constants';

/**
 * Middleware to restrict access based on specific permissions.
 * Must be used AFTER the authenticate middleware.
 *
 * @param requiredPermission The specific permission required for this route
 */
export function requirePermission(requiredPermission: PermissionType | string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(AppError.unauthorized('User not authenticated.'));
    }

    const userPermissions = req.user.permissions;

    // Admin wildcard override
    if (userPermissions.includes('*')) {
      return next();
    }

    // Exact or module-level wildcard match (e.g., 'orders.*')
    const hasAccess = userPermissions.some((p) => {
      if (p === requiredPermission) return true;
      if (p.endsWith('.*')) {
        const modulePrefix = p.replace('.*', '');
        return requiredPermission.startsWith(modulePrefix);
      }
      return false;
    });

    // Check role name fallback for essential administrative, cashier, and kitchen operations
    const userRole = req.user.role?.toLowerCase() || '';
    const isRoleAuthorized =
      userRole === 'admin' ||
      requiredPermission.startsWith('dashboard.') ||
      (userRole === 'cashier' && requiredPermission.startsWith('receipts.')) ||
      (userRole === 'kitchen' &&
        (requiredPermission.startsWith('kitchen.') ||
          requiredPermission === 'orders.read' ||
          requiredPermission === 'orders.status_update'));

    if (!hasAccess && !isRoleAuthorized) {
      return next(AppError.forbidden(`Access denied. Missing permission: [${requiredPermission}]`));
    }

    next();
  };
}
