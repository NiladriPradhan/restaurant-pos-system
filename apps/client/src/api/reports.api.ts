import { apiClient } from '../lib/axios';
import type {
  ReportQueryParams,
  SalesReportResponse,
  OrderReportResponse,
  ItemSalesReportResponse,
  CategorySalesReportResponse,
  CashierSalesReportResponse,
  PaymentReportResponse,
  TaxReportResponse,
  DiscountReportResponse,
  CustomerReportResponse,
  CancelledOrdersReportResponse,
} from '@restaurant-pos/types';

export const reportsApi = {
  getSalesReport: async (params?: ReportQueryParams): Promise<SalesReportResponse> => {
    const res = await apiClient.get('/reports/sales', { params });
    return res.data.data;
  },

  getOrderReport: async (params?: ReportQueryParams): Promise<OrderReportResponse> => {
    const res = await apiClient.get('/reports/orders', { params });
    return res.data.data;
  },

  getItemSalesReport: async (params?: ReportQueryParams): Promise<ItemSalesReportResponse> => {
    const res = await apiClient.get('/reports/items', { params });
    return res.data.data;
  },

  getCategorySalesReport: async (params?: ReportQueryParams): Promise<CategorySalesReportResponse> => {
    const res = await apiClient.get('/reports/categories', { params });
    return res.data.data;
  },

  getCashierSalesReport: async (params?: ReportQueryParams): Promise<CashierSalesReportResponse> => {
    const res = await apiClient.get('/reports/cashiers', { params });
    return res.data.data;
  },

  getPaymentReport: async (params?: ReportQueryParams): Promise<PaymentReportResponse> => {
    const res = await apiClient.get('/reports/payments', { params });
    return res.data.data;
  },

  getTaxReport: async (params?: ReportQueryParams): Promise<TaxReportResponse> => {
    const res = await apiClient.get('/reports/tax', { params });
    return res.data.data;
  },

  getDiscountReport: async (params?: ReportQueryParams): Promise<DiscountReportResponse> => {
    const res = await apiClient.get('/reports/discounts', { params });
    return res.data.data;
  },

  getCustomerReport: async (params?: ReportQueryParams): Promise<CustomerReportResponse> => {
    const res = await apiClient.get('/reports/customers', { params });
    return res.data.data;
  },

  getCancelledOrdersReport: async (params?: ReportQueryParams): Promise<CancelledOrdersReportResponse> => {
    const res = await apiClient.get('/reports/cancelled-orders', { params });
    return res.data.data;
  },

  downloadCSV: async (reportType: string, params?: ReportQueryParams): Promise<void> => {
    const response = await apiClient.get(`/reports/${reportType}`, {
      params: { ...params, format: 'csv' },
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${reportType}-report.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
