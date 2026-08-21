import { Router } from 'express';
import {
  getDailyReport,
  getPaymentById,
  getPayments,
  processPayment,
  refundPayment,
} from '../controllers/payment.controller.js';
import { validate } from '../validators/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import { processPaymentSchema, refundPaymentSchema } from '@restaurant-pos/validation';
import { PERMISSIONS } from '@restaurant-pos/constants';

export const paymentRouter = Router();

// All payment endpoints require authentication
paymentRouter.use(authenticate);

// Process payment (Cashier / Manager)
paymentRouter.post(
  '/',
  requirePermission(PERMISSIONS.PAYMENT_PROCESS),
  validate(processPaymentSchema),
  asyncHandler(processPayment)
);

// List payment history (Cashier / Manager / Admin)
paymentRouter.get('/', requirePermission(PERMISSIONS.PAYMENT_READ), asyncHandler(getPayments));

// Daily payment aggregation report (Manager / Admin)
paymentRouter.get(
  '/reports/daily',
  requirePermission(PERMISSIONS.REPORTS_VIEW),
  asyncHandler(getDailyReport)
);

// Single payment transaction detail
paymentRouter.get('/:id', requirePermission(PERMISSIONS.PAYMENT_READ), asyncHandler(getPaymentById));

// Refund payment (Manager / Admin)
paymentRouter.post(
  '/:id/refund',
  requirePermission(PERMISSIONS.PAYMENT_REFUND),
  validate(refundPaymentSchema),
  asyncHandler(refundPayment)
);
