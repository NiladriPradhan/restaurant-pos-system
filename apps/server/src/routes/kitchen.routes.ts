import { Router } from 'express';
import { getKitchenOrders, updateKitchenStatus } from '../controllers/order.controller.js';
import { validate } from '../validators/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import { PERMISSIONS } from '@restaurant-pos/constants';
import { updateKitchenStatusSchema } from '@restaurant-pos/validation';

export const kitchenRouter = Router();

kitchenRouter.use(authenticate);

// Get active orders for Kitchen Display System
kitchenRouter.get(
  '/orders',
  requirePermission(PERMISSIONS.ORDER_READ),
  asyncHandler(getKitchenOrders),
);

// Update kitchen status for an order
kitchenRouter.patch(
  '/orders/:id/status',
  requirePermission(PERMISSIONS.ORDER_STATUS_UPDATE),
  validate(updateKitchenStatusSchema),
  asyncHandler(updateKitchenStatus),
);
