import { apiClient } from '../lib/axios';
import type {
  DashboardSummary,
  SalesChartDataPoint,
  OrderStatistics,
  TopSellingItem,
  CategorySalesData,
  PaymentBreakdownItem,
  RecentOrderSummary,
  DashboardPeriod,
} from '@restaurant-pos/types';

export interface DashboardFilterParams {
  period?: DashboardPeriod;
  startDate?: string;
  endDate?: string;
}

export const dashboardApi = {
  getSummary: async (params?: DashboardFilterParams): Promise<DashboardSummary> => {
    const res = await apiClient.get('/dashboard/summary', { params });
    return res.data.data;
  },

  getSalesChart: async (params?: DashboardFilterParams): Promise<SalesChartDataPoint[]> => {
    const res = await apiClient.get('/dashboard/sales', { params });
    return res.data.data;
  },

  getOrderStatistics: async (params?: DashboardFilterParams): Promise<OrderStatistics> => {
    const res = await apiClient.get('/dashboard/orders', { params });
    return res.data.data;
  },

  getTopItems: async (
    params?: DashboardFilterParams & { limit?: number }
  ): Promise<TopSellingItem[]> => {
    const res = await apiClient.get('/dashboard/top-items', { params });
    return res.data.data;
  },

  getCategorySales: async (params?: DashboardFilterParams): Promise<CategorySalesData[]> => {
    const res = await apiClient.get('/dashboard/categories', { params });
    return res.data.data;
  },

  getPaymentBreakdown: async (params?: DashboardFilterParams): Promise<PaymentBreakdownItem[]> => {
    const res = await apiClient.get('/dashboard/payments', { params });
    return res.data.data;
  },

  getRecentOrders: async (limit: number = 10): Promise<RecentOrderSummary[]> => {
    const res = await apiClient.get('/dashboard/recent-orders', { params: { limit } });
    return res.data.data;
  },
};
