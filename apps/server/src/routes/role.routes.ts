import { Router } from 'express';
import {
  createRole,
  deleteRole,
  getRoleById,
  getRoles,
  updateRole,
} from '../controllers/role.controller.js';
import { validate } from '../validators/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import { createRoleSchema, updateRoleSchema } from '@restaurant-pos/validation';
import { PERMISSIONS } from '@restaurant-pos/constants';

export const roleRouter = Router();

// All role routes require authentication
roleRouter.use(authenticate);

// List all roles (requires ROLE_READ permission)
roleRouter.get('/', requirePermission(PERMISSIONS.ROLE_READ), asyncHandler(getRoles));

// Get specific role (requires ROLE_READ permission)
roleRouter.get('/:id', requirePermission(PERMISSIONS.ROLE_READ), asyncHandler(getRoleById));

// Create role (requires ROLE_CREATE permission)
roleRouter.post(
  '/',
  requirePermission(PERMISSIONS.ROLE_CREATE),
  validate(createRoleSchema),
  asyncHandler(createRole)
);

// Update role (requires ROLE_UPDATE permission)
roleRouter.put(
  '/:id',
  requirePermission(PERMISSIONS.ROLE_UPDATE),
  validate(updateRoleSchema),
  asyncHandler(updateRole)
);

// Delete role (requires ROLE_DELETE permission)
roleRouter.delete('/:id', requirePermission(PERMISSIONS.ROLE_DELETE), asyncHandler(deleteRole));
