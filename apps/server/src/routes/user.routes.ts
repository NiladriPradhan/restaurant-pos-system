import { Router } from 'express';
import {
  createUser,
  deleteUser,
  getUserById,
  getUsers,
  updateUser,
  updateUserStatus,
} from '../controllers/user.controller.js';
import { validate } from '../validators/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import { createUserSchema, updateUserSchema, updateUserStatusSchema } from '@restaurant-pos/validation';
import { PERMISSIONS } from '@restaurant-pos/constants';

export const userRouter = Router();

// All user routes require authentication
userRouter.use(authenticate);

// Get list of users
userRouter.get('/', requirePermission(PERMISSIONS.USER_READ), asyncHandler(getUsers));

// Get user by ID
userRouter.get('/:id', requirePermission(PERMISSIONS.USER_READ), asyncHandler(getUserById));

// Create user
userRouter.post(
  '/',
  requirePermission(PERMISSIONS.USER_CREATE),
  validate(createUserSchema),
  asyncHandler(createUser),
);

// Update user
userRouter.put(
  '/:id',
  requirePermission(PERMISSIONS.USER_UPDATE),
  validate(updateUserSchema),
  asyncHandler(updateUser),
);

// Activate / Deactivate user
userRouter.patch(
  '/:id/status',
  requirePermission(PERMISSIONS.USER_UPDATE),
  validate(updateUserStatusSchema),
  asyncHandler(updateUserStatus),
);

// Delete user (Soft Delete)
userRouter.delete('/:id', requirePermission(PERMISSIONS.USER_DELETE), asyncHandler(deleteUser));
