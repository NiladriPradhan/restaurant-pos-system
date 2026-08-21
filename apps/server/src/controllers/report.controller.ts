/* eslint-disable @typescript-eslint/no-explicit-any */

import type { Request, Response } from 'express';
import * as reportService from '../services/report.service.js';
import type { ReportQueryParams } from '@restaurant-pos/types';

export const getSalesReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getSalesReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('sales', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="sales-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Sales report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch sales report.',
    });
  }
};

export const getOrderReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getOrderReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('orders', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="order-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Order report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch order report.',
    });
  }
};

export const getItemSalesReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getItemSalesReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('items', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="item-sales-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Item sales report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch item sales report.',
    });
  }
};

export const getCategorySalesReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getCategorySalesReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('categories', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="category-sales-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Category sales report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch category sales report.',
    });
  }
};

export const getCashierSalesReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const userRole =
      (req as any).user?.role?.name?.toLowerCase() || (req as any).user?.role?.toLowerCase();
    if (userRole !== 'admin' && userRole !== 'manager') {
      res.status(403).json({
        success: false,
        message: 'Forbidden: Cashier performance report is restricted to Admin and Manager roles.',
      });
      return;
    }

    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getCashierSalesReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('cashiers', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="cashier-sales-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Cashier sales report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch cashier sales report.',
    });
  }
};

export const getPaymentReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getPaymentReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('payments', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="payment-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Payment report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch payment report.',
    });
  }
};

export const getTaxReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getTaxReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('tax', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="tax-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Tax report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch tax report.',
    });
  }
};

export const getDiscountReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getDiscountReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('discounts', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="discount-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Discount report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch discount report.',
    });
  }
};

export const getCustomerReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getCustomerReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('customers', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="customer-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Customer report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch customer report.',
    });
  }
};

export const getCancelledOrdersReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const userRole =
      (req as any).user?.role?.name?.toLowerCase() || (req as any).user?.role?.toLowerCase();
    if (userRole === 'kitchen') {
      res.status(403).json({
        success: false,
        message: 'Forbidden: Kitchen staff is not authorized to access cancelled orders report.',
      });
      return;
    }

    const params: ReportQueryParams = req.query as any;
    const data = await reportService.getCancelledOrdersReport(params);

    if (params.format === 'csv') {
      const csv = reportService.exportReportToCSV('cancelled-orders', data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="cancelled-orders-report.csv"');
      res.status(200).send(csv);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Cancelled orders report fetched successfully.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch cancelled orders report.',
    });
  }
};
