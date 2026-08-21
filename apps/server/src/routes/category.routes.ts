import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  updateCategoryStatus,
} from '../controllers/category.controller.js';
import { validate } from '../validators/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import {
  createCategorySchema,
  updateCategorySchema,
  updateCategoryStatusSchema,
} from '@restaurant-pos/validation';
import { PERMISSIONS } from '@restaurant-pos/constants';

export const categoryRouter = Router();

// All category routes require authentication
categoryRouter.use(authenticate);

// Get list of categories
categoryRouter.get('/', requirePermission(PERMISSIONS.CATEGORY_READ), asyncHandler(getCategories));

// Get category by ID
categoryRouter.get('/:id', requirePermission(PERMISSIONS.CATEGORY_READ), asyncHandler(getCategoryById));

// Create category
categoryRouter.post(
  '/',
  requirePermission(PERMISSIONS.CATEGORY_CREATE),
  validate(createCategorySchema),
  asyncHandler(createCategory),
);

// Update category
categoryRouter.put(
  '/:id',
  requirePermission(PERMISSIONS.CATEGORY_UPDATE),
  validate(updateCategorySchema),
  asyncHandler(updateCategory),
);

// Activate / Deactivate category status
categoryRouter.patch(
  '/:id/status',
  requirePermission(PERMISSIONS.CATEGORY_UPDATE),
  validate(updateCategoryStatusSchema),
  asyncHandler(updateCategoryStatus),
);

// Delete category (Soft Delete with checks)
categoryRouter.delete(
  '/:id',
  requirePermission(PERMISSIONS.CATEGORY_DELETE),
  asyncHandler(deleteCategory),
);
