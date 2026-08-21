import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { PERMISSIONS } from '@restaurant-pos/constants';
import {
  getDashboardSummary,
  getSalesChart,
  getOrderStatistics,
  getTopSellingItems,
  getCategorySales,
  getPaymentBreakdown,
  getRecentOrders,
} from '../controllers/dashboard.controller.js';

export const dashboardRouter = Router();

// Protect all dashboard routes with JWT authentication & permission check
dashboardRouter.use(authenticate);
dashboardRouter.use(requirePermission(PERMISSIONS.DASHBOARD_VIEW || 'dashboard.view'));

dashboardRouter.get('/summary', getDashboardSummary);
dashboardRouter.get('/sales', getSalesChart);
dashboardRouter.get('/orders', getOrderStatistics);
dashboardRouter.get('/top-items', getTopSellingItems);
dashboardRouter.get('/categories', getCategorySales);
dashboardRouter.get('/payments', getPaymentBreakdown);
dashboardRouter.get('/recent-orders', getRecentOrders);
