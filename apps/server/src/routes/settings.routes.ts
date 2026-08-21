import { Router, type Request, type Response, type NextFunction } from 'express';
import { getSettings, updateSettings, uploadLogo, deleteLogo } from '../modules/settings/controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { AppError } from '../errors/app-error.js';

export const settingsRouter = Router();

// All settings routes require authentication
settingsRouter.use(authenticate);

/**
 * Middleware to restrict GET /api/settings to Admin, Manager, and Cashier.
 * Kitchen and Waiter roles are denied.
 */
function requireSettingsRead(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(AppError.unauthorized('User not authenticated.'));
  }

  const role = req.user.role?.toLowerCase() || '';
  const permissions = req.user.permissions || [];

  if (permissions.includes('*') || role === 'admin' || role === 'manager' || role === 'cashier') {
    return next();
  }

  return next(AppError.forbidden('Access denied. You do not have permission to view settings.'));
}

/**
 * Middleware to restrict PUT/POST/DELETE settings write operations to Admin and Manager.
 * Cashier, Kitchen, Waiter are denied.
 */
function requireSettingsWrite(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(AppError.unauthorized('User not authenticated.'));
  }

  const role = req.user.role?.toLowerCase() || '';
  const permissions = req.user.permissions || [];

  if (permissions.includes('*') || role === 'admin' || role === 'manager') {
    return next();
  }

  return next(AppError.forbidden('Access denied. Administrative settings can only be updated by Admin or Manager.'));
}

// GET /api/settings - Read settings (Admin, Manager, Cashier)
settingsRouter.get('/', requireSettingsRead, getSettings);

// PUT /api/settings - Update settings (Admin, Manager)
settingsRouter.put('/', requireSettingsWrite, updateSettings);

// POST /api/settings/logo - Upload/update logo (Admin, Manager)
settingsRouter.post('/logo', requireSettingsWrite, uploadLogo);

// DELETE /api/settings/logo - Remove logo (Admin, Manager)
settingsRouter.delete('/logo', requireSettingsWrite, deleteLogo);
