import { Router } from 'express';
import {
  getReceiptByInvoiceNumber,
  getReceiptByOrderId,
  printReceipt,
  reprintReceipt,
} from '../controllers/receipt.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import { PERMISSIONS } from '@restaurant-pos/constants';

export const receiptRouter = Router();

receiptRouter.use(authenticate);

// Get receipt data by order ID (view-only for waiter; print roles also use this for preview)
receiptRouter.get(
  '/order/:orderId',
  requirePermission(PERMISSIONS.RECEIPT_VIEW),
  asyncHandler(getReceiptByOrderId),
);

// Get receipt data by invoice number
receiptRouter.get(
  '/invoice/:invoiceNumber',
  requirePermission(PERMISSIONS.RECEIPT_VIEW),
  asyncHandler(getReceiptByInvoiceNumber),
);

// Log print event and return receipt data
receiptRouter.post(
  '/order/:orderId/print',
  requirePermission(PERMISSIONS.RECEIPT_PRINT),
  asyncHandler(printReceipt),
);

// Log reprint event and return receipt data with COPY watermark
receiptRouter.post(
  '/order/:orderId/reprint',
  requirePermission(PERMISSIONS.RECEIPT_REPRINT),
  asyncHandler(reprintReceipt),
);
