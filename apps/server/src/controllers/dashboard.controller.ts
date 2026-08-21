import type { Request, Response } from 'express';
import * as dashboardService from '../services/dashboard.service.js';
import { sendSuccess } from '../utils/api-response.js';

export async function getDashboardSummary(req: Request, res: Response) {
  const period = req.query.period as string | undefined;
  const startDate = req.query.startDate as string | undefined;
  const endDate = req.query.endDate as string | undefined;

  const role = (req.user?.role || '').toLowerCase();

  const summary = await dashboardService.getDashboardSummary(period, startDate, endDate);

  // If kitchen or waiter role, hide financial metrics to enforce RBAC safety
  if (role === 'kitchen' || role === 'waiter') {
    return sendSuccess(
      res,
      {
        ...summary,
        todaySales: 0,
        averageOrderValue: 0,
        previousSales: 0,
        salesGrowth: 0,
      },
      'Dashboard summary retrieved successfully.'
    );
  }

  return sendSuccess(res, summary, 'Dashboard summary retrieved successfully.');
}

export async function getSalesChart(req: Request, res: Response) {
  const period = req.query.period as string | undefined;
  const startDate = req.query.startDate as string | undefined;
  const endDate = req.query.endDate as string | undefined;

  const role = (req.user?.role || '').toLowerCase();
  if (role === 'kitchen' || role === 'waiter') {
    return sendSuccess(res, [], 'Sales chart restricted for this role.');
  }

  const chartData = await dashboardService.getSalesChartData(period, startDate, endDate);
  return sendSuccess(res, chartData, 'Sales chart data retrieved successfully.');
}

export async function getOrderStatistics(req: Request, res: Response) {
  const period = req.query.period as string | undefined;
  const startDate = req.query.startDate as string | undefined;
  const endDate = req.query.endDate as string | undefined;

  const orderStats = await dashboardService.getOrderStatistics(period, startDate, endDate);
  return sendSuccess(res, orderStats, 'Order statistics retrieved successfully.');
}

export async function getTopSellingItems(req: Request, res: Response) {
  const period = req.query.period as string | undefined;
  const startDate = req.query.startDate as string | undefined;
  const endDate = req.query.endDate as string | undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 5;

  const role = (req.user?.role || '').toLowerCase();
  let topItems = await dashboardService.getTopSellingItems(period, startDate, endDate, limit);

  // If kitchen or waiter role, strip financial revenue field
  if (role === 'kitchen' || role === 'waiter') {
    topItems = topItems.map((item) => ({ ...item, revenue: 0 }));
  }

  return sendSuccess(res, topItems, 'Top selling items retrieved successfully.');
}

export async function getCategorySales(req: Request, res: Response) {
  const period = req.query.period as string | undefined;
  const startDate = req.query.startDate as string | undefined;
  const endDate = req.query.endDate as string | undefined;

  const role = (req.user?.role || '').toLowerCase();
  if (role === 'kitchen' || role === 'waiter') {
    return sendSuccess(res, [], 'Category sales restricted for this role.');
  }

  const categories = await dashboardService.getCategorySales(period, startDate, endDate);
  return sendSuccess(res, categories, 'Category sales retrieved successfully.');
}

export async function getPaymentBreakdown(req: Request, res: Response) {
  const period = req.query.period as string | undefined;
  const startDate = req.query.startDate as string | undefined;
  const endDate = req.query.endDate as string | undefined;

  const role = (req.user?.role || '').toLowerCase();
  if (role === 'kitchen' || role === 'waiter') {
    return sendSuccess(res, [], 'Payment breakdown restricted for this role.');
  }

  const payments = await dashboardService.getPaymentBreakdown(period, startDate, endDate);
  return sendSuccess(res, payments, 'Payment breakdown retrieved successfully.');
}

export async function getRecentOrders(req: Request, res: Response) {
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
  const recentOrders = await dashboardService.getRecentOrders(limit);
  return sendSuccess(res, recentOrders, 'Recent orders retrieved successfully.');
}
