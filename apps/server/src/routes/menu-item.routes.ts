import { Router } from 'express';
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItemById,
  getMenuItems,
  updateMenuAvailability,
  updateMenuItem,
} from '../controllers/menu-item.controller.js';
import { validate } from '../validators/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import {
  createMenuItemSchema,
  updateMenuAvailabilitySchema,
  updateMenuItemSchema,
} from '@restaurant-pos/validation';
import { PERMISSIONS } from '@restaurant-pos/constants';

export const menuItemRouter = Router();

// All menu routes require authentication
menuItemRouter.use(authenticate);

// Get list of menu items
menuItemRouter.get('/', requirePermission(PERMISSIONS.MENU_READ), asyncHandler(getMenuItems));

// Get menu item by ID
menuItemRouter.get('/:id', requirePermission(PERMISSIONS.MENU_READ), asyncHandler(getMenuItemById));

// Create menu item
menuItemRouter.post(
  '/',
  requirePermission(PERMISSIONS.MENU_CREATE),
  validate(createMenuItemSchema),
  asyncHandler(createMenuItem),
);

// Update menu item
menuItemRouter.put(
  '/:id',
  requirePermission(PERMISSIONS.MENU_UPDATE),
  validate(updateMenuItemSchema),
  asyncHandler(updateMenuItem),
);

// Toggle availability of menu item
menuItemRouter.patch(
  '/:id/availability',
  requirePermission(PERMISSIONS.MENU_UPDATE),
  validate(updateMenuAvailabilitySchema),
  asyncHandler(updateMenuAvailability),
);

// Delete menu item (Soft Delete)
menuItemRouter.delete(
  '/:id',
  requirePermission(PERMISSIONS.MENU_DELETE),
  asyncHandler(deleteMenuItem),
);
