import { Router } from 'express';
import {
  createCustomer,
  deleteCustomer,
  getCustomerById,
  getCustomerOrders,
  getCustomers,
  searchCustomers,
  updateCustomer,
} from '../controllers/customer.controller.js';
import { validate } from '../validators/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import { createCustomerSchema, updateCustomerSchema } from '@restaurant-pos/validation';
import { PERMISSIONS } from '@restaurant-pos/constants';

export const customerRouter = Router();

// All customer routes require authentication
customerRouter.use(authenticate);

// Search customers (fast lookup by keyword/name/phone)
customerRouter.get('/search', requirePermission(PERMISSIONS.CUSTOMER_READ), asyncHandler(searchCustomers));

// Get list of customers
customerRouter.get('/', requirePermission(PERMISSIONS.CUSTOMER_READ), asyncHandler(getCustomers));

// Get customer by ID
customerRouter.get('/:id', requirePermission(PERMISSIONS.CUSTOMER_READ), asyncHandler(getCustomerById));

// Get customer order history
customerRouter.get('/:id/orders', requirePermission(PERMISSIONS.CUSTOMER_READ), asyncHandler(getCustomerOrders));

// Create customer
customerRouter.post(
  '/',
  requirePermission(PERMISSIONS.CUSTOMER_CREATE),
  validate(createCustomerSchema),
  asyncHandler(createCustomer),
);

// Update customer
customerRouter.put(
  '/:id',
  requirePermission(PERMISSIONS.CUSTOMER_UPDATE),
  validate(updateCustomerSchema),
  asyncHandler(updateCustomer),
);

// Delete customer (Soft Delete)
customerRouter.delete('/:id', requirePermission(PERMISSIONS.CUSTOMER_DELETE), asyncHandler(deleteCustomer));
