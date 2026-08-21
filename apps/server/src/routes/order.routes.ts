import { Router } from 'express';
import {
  calculateCart,
  cancelOrder,
  createOrder,
  getInvoice,
  getOrderById,
  getOrders,
  updateOrderStatus,
  updateKitchenStatus,
  updateFulfillmentStatus,
} from '../controllers/order.controller.js';
import { validate } from '../validators/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import {
  calculateCartSchema,
  createOrderSchema,
  updateOrderStatusSchema,
  updateKitchenStatusSchema,
  updateFulfillmentStatusSchema,
} from '@restaurant-pos/validation';
import { PERMISSIONS } from '@restaurant-pos/constants';

export const orderRouter = Router();

// All order endpoints require authentication
orderRouter.use(authenticate);

// Calculate totals for a candidate cart (Cashier/Staff)
orderRouter.post(
  '/calculate',
  requirePermission(PERMISSIONS.ORDER_CREATE),
  validate(calculateCartSchema),
  asyncHandler(calculateCart),
);

// Create new order (Cashier/Staff)
orderRouter.post(
  '/',
  requirePermission(PERMISSIONS.ORDER_CREATE),
  validate(createOrderSchema),
  asyncHandler(createOrder),
);

// List orders (All roles with read permission)
orderRouter.get('/', requirePermission(PERMISSIONS.ORDER_READ), asyncHandler(getOrders));

// Get specific order detail
orderRouter.get('/:id', requirePermission(PERMISSIONS.ORDER_READ), asyncHandler(getOrderById));

// Get printable invoice data
orderRouter.get(
  '/:id/invoice',
  requirePermission(PERMISSIONS.ORDER_READ),
  asyncHandler(getInvoice),
);

// Update order status (Kitchen/Cashier)
orderRouter.patch(
  '/:id/status',
  requirePermission(PERMISSIONS.ORDER_STATUS_UPDATE),
  validate(updateOrderStatusSchema),
  asyncHandler(updateOrderStatus),
);

// Update kitchen status (Kitchen/Staff)
orderRouter.patch(
  '/:id/kitchen-status',
  requirePermission(PERMISSIONS.ORDER_STATUS_UPDATE),
  validate(updateKitchenStatusSchema),
  asyncHandler(updateKitchenStatus),
);

// Update fulfillment status (Kitchen/Cashier/Waiter)
orderRouter.patch(
  '/:id/fulfillment-status',
  requirePermission(PERMISSIONS.ORDER_STATUS_UPDATE),
  validate(updateFulfillmentStatusSchema),
  asyncHandler(updateFulfillmentStatus),
);

// Cancel order (Manager/Admin)
orderRouter.patch(
  '/:id/cancel',
  requirePermission(PERMISSIONS.ORDER_DELETE),
  asyncHandler(cancelOrder),
);
