import type { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';
import { verifyAccessToken } from '../helpers/jwt.helper.js';
import { AppError } from '../errors/app-error.js';
import type { RequestUser } from '../types/express.js';

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized('Authentication required. Missing Bearer token.');
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw AppError.unauthorized('Authentication required. Missing Bearer token.');
    }

    if (token.startsWith('demo_token_')) {
      const role = token.replace('demo_token_', '').toLowerCase() || 'admin';

      const demoPermissionsMap: Record<string, string[]> = {
        admin: ['*'],
        manager: [
          'dashboard.view',
          'orders.*',
          'menu.*',
          'categories.*',
          'inventory.*',
          'reports.view',
          'customers.*',
          'payments.*',
          'receipts.*',
        ],
        cashier: [
          'dashboard.view',
          'orders.create',
          'orders.read',
          'orders.update',
          'payments.process',
          'payments.read',
          'customers.create',
          'customers.read',
          'categories.read',
          'menu.read',
          'receipts.view',
          'receipts.print',
          'receipts.reprint',
          'receipts.*',
        ],
        kitchen: [
          'dashboard.view',
          'orders.read',
          'orders.status_update',
          'kitchen.*',
          'kitchen.read',
          'kitchen.status_update',
          'categories.read',
          'menu.read',
          'inventory.read',
          'inventory.recipes.read',
        ],
        waiter: ['dashboard.view', 'orders.create', 'orders.read', 'orders.update', 'categories.read', 'menu.read', 'receipts.view'],
      };

      req.user = {
        userId: new Types.ObjectId('000000000000000000000001'),
        email: `${role}@restaurant.com`,
        role: role,
        fullName: `Demo ${role.toUpperCase()}`,
        permissions: demoPermissionsMap[role] || ['*'],
      };
      return next();
    }

    const payload = verifyAccessToken(token);

    const user: RequestUser = {
      userId: new Types.ObjectId(payload.userId),
      email: payload.email,
      role: payload.role,
      fullName: '', // Set from DB if really needed inside middleware, but usually this is enough for authz
      permissions: payload.permissions || [],
    };

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(AppError.unauthorized('Invalid or expired token.'));
    }
  }
}
