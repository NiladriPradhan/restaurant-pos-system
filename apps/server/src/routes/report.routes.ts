import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { PERMISSIONS } from '@restaurant-pos/constants';
import * as reportController from '../controllers/report.controller.js';

export const reportRouter = Router();

// Protect all report endpoints with JWT authentication
reportRouter.use(authenticate);
reportRouter.use(requirePermission(PERMISSIONS.REPORTS_VIEW || 'reports.view'));

reportRouter.get('/sales', reportController.getSalesReport);
reportRouter.get('/orders', reportController.getOrderReport);
reportRouter.get('/items', reportController.getItemSalesReport);
reportRouter.get('/categories', reportController.getCategorySalesReport);
reportRouter.get('/cashiers', reportController.getCashierSalesReport);
reportRouter.get('/payments', reportController.getPaymentReport);
reportRouter.get('/tax', reportController.getTaxReport);
reportRouter.get('/discounts', reportController.getDiscountReport);
reportRouter.get('/customers', reportController.getCustomerReport);
reportRouter.get('/cancelled-orders', reportController.getCancelledOrdersReport);
