/* eslint-disable @typescript-eslint/no-explicit-any */

import { Types } from 'mongoose';
import { Order, Payment, Customer } from '../models/index.js';
import type {
  ReportPeriod,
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

/**
 * Calculates start and end dates based on preset period or custom range.
 * Validates endDate >= startDate.
 */
export function getReportDateRange(
  period?: ReportPeriod,
  startDateStr?: string,
  endDateStr?: string,
) {
  const now = new Date();
  let startDate: Date;
  let endDate: Date;

  if (period === 'yesterday') {
    startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 1);
    startDate.setHours(0, 0, 0, 0);

    endDate = new Date(startDate);
    endDate.setHours(23, 59, 59, 999);
  } else if (period === '7days') {
    endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);

    startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);
  } else if (period === '30days') {
    endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);

    startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 29);
    startDate.setHours(0, 0, 0, 0);
  } else if (period === 'thisMonth') {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  } else if (period === 'lastMonth') {
    startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
    endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  } else if (period === 'custom' && startDateStr && endDateStr) {
    startDate = new Date(startDateStr);
    startDate.setHours(0, 0, 0, 0);

    endDate = new Date(endDateStr);
    endDate.setHours(23, 59, 59, 999);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new Error('Invalid date format supplied for custom range.');
    }

    if (endDate.getTime() < startDate.getTime()) {
      throw new Error('End date must be greater than or equal to start date.');
    }
  } else {
    // Default 'today'
    startDate = new Date(now);
    startDate.setHours(0, 0, 0, 0);

    endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);
  }

  return { startDate, endDate };
}

// ─── 1. Sales Report ─────────────────────────────────────────────────────────

export async function getSalesReport(params: ReportQueryParams): Promise<SalesReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );

  const matchFilter: Record<string, any> = {
    createdAt: { $gte: startDate, $lte: endDate },
    orderStatus: { $ne: 'cancelled' },
    paymentStatus: 'paid',
  };

  const [summaryAgg, trendAgg] = await Promise.all([
    Order.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$grandTotal' },
          totalOrders: { $sum: 1 },
          subtotal: { $sum: '$subtotal' },
          discountAmount: { $sum: '$discountAmount' },
          taxAmount: { $sum: '$taxAmount' },
        },
      },
    ]),

    Order.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sales: { $sum: '$grandTotal' },
          orders: { $sum: 1 },
          subtotal: { $sum: '$subtotal' },
          taxAmount: { $sum: '$taxAmount' },
          discountAmount: { $sum: '$discountAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const rawSummary = summaryAgg[0] || {};
  const totalSales = Number((rawSummary.totalSales || 0).toFixed(2));
  const totalOrders = rawSummary.totalOrders || 0;
  const subtotal = Number((rawSummary.subtotal || 0).toFixed(2));
  const discountAmount = Number((rawSummary.discountAmount || 0).toFixed(2));
  const taxAmount = Number((rawSummary.taxAmount || 0).toFixed(2));
  const netSales = totalSales;
  const averageOrderValue = totalOrders > 0 ? Number((totalSales / totalOrders).toFixed(2)) : 0;

  // Build daily trend map
  const trendMap = new Map<
    string,
    { sales: number; orders: number; subtotal: number; taxAmount: number; discountAmount: number }
  >();
  for (const item of trendAgg) {
    trendMap.set(item._id, {
      sales: Number(item.sales.toFixed(2)),
      orders: item.orders,
      subtotal: Number(item.subtotal.toFixed(2)),
      taxAmount: Number(item.taxAmount.toFixed(2)),
      discountAmount: Number(item.discountAmount.toFixed(2)),
    });
  }

  const trend = [];
  const cur = new Date(startDate);
  while (cur <= endDate) {
    const dateStr = cur.toISOString().split('T')[0]!;
    const label = cur.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const data = trendMap.get(dateStr) || {
      sales: 0,
      orders: 0,
      subtotal: 0,
      taxAmount: 0,
      discountAmount: 0,
    };

    trend.push({
      label,
      date: dateStr,
      sales: data.sales,
      orders: data.orders,
      subtotal: data.subtotal,
      taxAmount: data.taxAmount,
      discountAmount: data.discountAmount,
    });
    cur.setDate(cur.getDate() + 1);
  }

  return {
    summary: {
      totalSales,
      totalOrders,
      subtotal,
      discountAmount,
      taxAmount,
      netSales,
      averageOrderValue,
    },
    trend,
  };
}

// ─── 2. Order Report ─────────────────────────────────────────────────────────

export async function getOrderReport(params: ReportQueryParams): Promise<OrderReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
  const skip = (page - 1) * limit;

  const matchFilter: Record<string, any> = {
    createdAt: { $gte: startDate, $lte: endDate },
  };

  if (params.status && params.status !== 'all') {
    matchFilter.orderStatus = params.status;
  }

  if (params.cashier && Types.ObjectId.isValid(params.cashier)) {
    matchFilter.cashier = new Types.ObjectId(params.cashier);
  }

  if (params.customer && Types.ObjectId.isValid(params.customer)) {
    matchFilter.customer = new Types.ObjectId(params.customer);
  }

  if (params.search) {
    matchFilter.$or = [
      { orderNumber: { $regex: params.search, $options: 'i' } },
      { invoiceNumber: { $regex: params.search, $options: 'i' } },
    ];
  }

  const [summaryAgg, items, totalCount] = await Promise.all([
    Order.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: '$orderStatus',
          count: { $sum: 1 },
        },
      },
    ]),

    Order.find(matchFilter)
      .populate('customer', 'name phone')
      .populate('cashier', 'fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Order.countDocuments(matchFilter),
  ]);

  const statusMap = new Map<string, number>();
  let totalOrders = 0;
  for (const item of summaryAgg) {
    statusMap.set(item._id, item.count);
    totalOrders += item.count;
  }

  const summary = {
    totalOrders,
    completedOrders: statusMap.get('completed') || 0,
    cancelledOrders: statusMap.get('cancelled') || 0,
    pendingOrders: statusMap.get('pending') || 0,
    preparingOrders: statusMap.get('preparing') || 0,
    readyOrders: statusMap.get('ready') || 0,
    servedOrders: statusMap.get('served') || 0,
  };

  const formattedItems = items.map((o: any) => ({
    _id: o._id.toString(),
    orderNumber: o.orderNumber,
    invoiceNumber: o.invoiceNumber || '—',
    customerName: o.customer?.name || 'Walk-in Customer',
    cashierName: o.cashier?.fullName || 'Cashier',
    itemCount: Array.isArray(o.items) ? o.items.length : 0,
    subtotal: Number(o.subtotal.toFixed(2)),
    discountAmount: Number(o.discountAmount.toFixed(2)),
    taxAmount: Number(o.taxAmount.toFixed(2)),
    grandTotal: Number(o.grandTotal.toFixed(2)),
    orderStatus: o.orderStatus,
    paymentStatus: o.paymentStatus,
    paymentMethod: o.paymentMethod || 'cash',
    createdAt: o.createdAt.toISOString(),
  }));

  return {
    summary,
    items: formattedItems,
    pagination: {
      totalItems: totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit) || 1,
    },
  };
}

// ─── 3. Item Sales Report ───────────────────────────────────────────────────

export async function getItemSalesReport(
  params: ReportQueryParams,
): Promise<ItemSalesReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
  const skip = (page - 1) * limit;

  const sortField = params.sortBy === 'revenue' ? 'revenue' : 'quantitySold';
  const sortDir = params.sortOrder === 'asc' ? 1 : -1;

  const pipeline: any[] = [
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        orderStatus: { $ne: 'cancelled' },
      },
    },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'menuItems',
        localField: 'items.menuItem',
        foreignField: '_id',
        as: 'menuInfo',
      },
    },
    { $unwind: { path: '$menuInfo', preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: 'categories',
        localField: 'menuInfo.category',
        foreignField: '_id',
        as: 'catInfo',
      },
    },
    { $unwind: { path: '$catInfo', preserveNullAndEmptyArrays: true } },
  ];

  if (params.category && Types.ObjectId.isValid(params.category)) {
    pipeline.push({
      $match: { 'menuInfo.category': new Types.ObjectId(params.category) },
    });
  }

  if (params.search) {
    pipeline.push({
      $match: { 'items.itemName': { $regex: params.search, $options: 'i' } },
    });
  }

  pipeline.push(
    {
      $group: {
        _id: '$items.menuItem',
        name: { $first: '$items.itemName' },
        categoryName: { $first: { $ifNull: ['$catInfo.name', 'General'] } },
        quantitySold: { $sum: '$items.quantity' },
        revenue: { $sum: '$items.subtotal' },
      },
    },
    { $sort: { [sortField]: sortDir, revenue: -1 } },
  );

  const allGrouped = await Order.aggregate(pipeline);

  const totalQuantity = allGrouped.reduce((sum, i) => sum + i.quantitySold, 0);
  const totalRevenue = allGrouped.reduce((sum, i) => sum + i.revenue, 0);

  const paginatedGrouped = allGrouped.slice(skip, skip + limit);

  const items = paginatedGrouped.map((i) => {
    const revenue = Number(i.revenue.toFixed(2));
    const percentageOfSales =
      totalRevenue > 0 ? Number(((revenue / totalRevenue) * 100).toFixed(1)) : 0;
    return {
      id: i._id ? i._id.toString() : i.name,
      name: i.name || 'Unknown Item',
      categoryName: i.categoryName || 'General',
      quantitySold: i.quantitySold,
      revenue,
      percentageOfSales,
    };
  });

  return {
    items,
    totalQuantity,
    totalRevenue: Number(totalRevenue.toFixed(2)),
    pagination: {
      totalItems: allGrouped.length,
      page,
      limit,
      totalPages: Math.ceil(allGrouped.length / limit) || 1,
    },
  };
}

// ─── 4. Category Sales Report ────────────────────────────────────────────────

export async function getCategorySalesReport(
  params: ReportQueryParams,
): Promise<CategorySalesReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );

  const sortField = params.sortBy === 'quantity' ? 'quantitySold' : 'revenue';
  const sortDir = params.sortOrder === 'asc' ? 1 : -1;

  const agg = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        orderStatus: { $ne: 'cancelled' },
      },
    },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'menuItems',
        localField: 'items.menuItem',
        foreignField: '_id',
        as: 'menuInfo',
      },
    },
    { $unwind: { path: '$menuInfo', preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: 'categories',
        localField: 'menuInfo.category',
        foreignField: '_id',
        as: 'categoryInfo',
      },
    },
    { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: { $ifNull: ['$categoryInfo._id', 'uncategorized'] },
        name: { $first: { $ifNull: ['$categoryInfo.name', 'General'] } },
        quantitySold: { $sum: '$items.quantity' },
        revenue: { $sum: '$items.subtotal' },
      },
    },
    { $sort: { [sortField]: sortDir } },
  ]);

  const totalQuantity = agg.reduce((sum, item) => sum + item.quantitySold, 0);
  const totalRevenue = agg.reduce((sum, item) => sum + item.revenue, 0);

  const categories = agg.map((item) => {
    const revenue = Number(item.revenue.toFixed(2));
    const percentageOfSales =
      totalRevenue > 0 ? Number(((revenue / totalRevenue) * 100).toFixed(1)) : 0;
    return {
      id: item._id ? item._id.toString() : 'uncategorized',
      name: item.name,
      quantitySold: item.quantitySold,
      revenue,
      percentageOfSales,
    };
  });

  return {
    categories,
    totalQuantity,
    totalRevenue: Number(totalRevenue.toFixed(2)),
  };
}

// ─── 5. Cashier Sales Report (Admin / Manager only) ──────────────────────────

export async function getCashierSalesReport(
  params: ReportQueryParams,
): Promise<CashierSalesReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );

  const agg = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        orderStatus: { $ne: 'cancelled' },
        paymentStatus: 'paid',
      },
    },
    {
      $group: {
        _id: '$cashier',
        orderCount: { $sum: 1 },
        totalSales: { $sum: '$grandTotal' },
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'cashierInfo',
      },
    },
    { $unwind: { path: '$cashierInfo', preserveNullAndEmptyArrays: true } },
    { $sort: { totalSales: -1 } },
  ]);

  let overallOrders = 0;
  let overallSales = 0;

  const cashiers = agg.map((item) => {
    const orderCount = item.orderCount || 0;
    const totalSales = Number((item.totalSales || 0).toFixed(2));
    const averageOrderValue = orderCount > 0 ? Number((totalSales / orderCount).toFixed(2)) : 0;

    overallOrders += orderCount;
    overallSales += totalSales;

    return {
      id: item._id ? item._id.toString() : 'unknown',
      fullName: item.cashierInfo?.fullName || 'Cashier Staff',
      email: item.cashierInfo?.email || '—',
      orderCount,
      totalSales,
      averageOrderValue,
    };
  });

  return {
    cashiers,
    totalOrders: overallOrders,
    totalSales: Number(overallSales.toFixed(2)),
  };
}

// ─── 6. Payment Report ───────────────────────────────────────────────────────

export async function getPaymentReport(params: ReportQueryParams): Promise<PaymentReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );

  const methodLabels: Record<string, string> = {
    cash: 'Cash',
    upi: 'UPI',
    card: 'Credit / Debit Card',
    split: 'Split Payment',
  };

  // Primary: payment collection (status = 'paid')
  const paymentAgg = await Payment.aggregate([
    {
      $match: {
        paymentDate: { $gte: startDate, $lte: endDate },
        status: 'paid',
      },
    },
    {
      $group: {
        _id: '$paymentMethod',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
      },
    },
  ]);

  const map = new Map<string, { count: number; totalAmount: number }>();
  ['cash', 'upi', 'card', 'split'].forEach((m) => map.set(m, { count: 0, totalAmount: 0 }));

  let overallTotal = 0;
  let overallCount = 0;

  if (paymentAgg.length > 0) {
    for (const item of paymentAgg) {
      const key = item._id ? item._id.toLowerCase() : 'cash';
      const existing = map.get(key) || { count: 0, totalAmount: 0 };
      const amount = Number(item.totalAmount.toFixed(2));
      map.set(key, {
        count: existing.count + item.count,
        totalAmount: existing.totalAmount + amount,
      });
      overallTotal += amount;
      overallCount += item.count;
    }
  } else {
    // Fallback: Order collection
    const orderAgg = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          orderStatus: { $ne: 'cancelled' },
          paymentStatus: 'paid',
        },
      },
      {
        $group: {
          _id: { $ifNull: ['$paymentMethod', 'cash'] },
          count: { $sum: 1 },
          totalAmount: { $sum: '$grandTotal' },
        },
      },
    ]);

    for (const item of orderAgg) {
      const key = item._id ? item._id.toLowerCase() : 'cash';
      const existing = map.get(key) || { count: 0, totalAmount: 0 };
      const amount = Number(item.totalAmount.toFixed(2));
      map.set(key, {
        count: existing.count + item.count,
        totalAmount: existing.totalAmount + amount,
      });
      overallTotal += amount;
      overallCount += item.count;
    }
  }

  const methods = [];
  for (const [method, data] of map.entries()) {
    const totalAmount = Number(data.totalAmount.toFixed(2));
    const percentage =
      overallTotal > 0 ? Number(((totalAmount / overallTotal) * 100).toFixed(1)) : 0;
    methods.push({
      method,
      label: methodLabels[method] || method.toUpperCase(),
      transactionCount: data.count,
      totalAmount,
      percentage,
    });
  }

  return {
    methods,
    totalTransactions: overallCount,
    totalAmount: Number(overallTotal.toFixed(2)),
  };
}

// ─── 7. Tax Report ───────────────────────────────────────────────────────────

export async function getTaxReport(params: ReportQueryParams): Promise<TaxReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );

  const matchFilter = {
    createdAt: { $gte: startDate, $lte: endDate },
    orderStatus: { $ne: 'cancelled' },
    paymentStatus: 'paid',
  };

  const [summaryAgg, dailyAgg] = await Promise.all([
    Order.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          subtotal: { $sum: '$subtotal' },
          discountAmount: { $sum: '$discountAmount' },
          taxAmount: { $sum: '$taxAmount' },
        },
      },
    ]),

    Order.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          orderCount: { $sum: 1 },
          subtotal: { $sum: '$subtotal' },
          discountAmount: { $sum: '$discountAmount' },
          taxAmount: { $sum: '$taxAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const rawSummary = summaryAgg[0] || {};
  const totalOrders = rawSummary.totalOrders || 0;
  const taxableSales = Number(
    ((rawSummary.subtotal || 0) - (rawSummary.discountAmount || 0)).toFixed(2),
  );
  const taxAmount = Number((rawSummary.taxAmount || 0).toFixed(2));
  const taxPercentage =
    taxableSales > 0 ? Number(((taxAmount / taxableSales) * 100).toFixed(1)) : 5.0; // standard 5% GST

  const breakdown = dailyAgg.map((item) => {
    const dayTaxable = Number((item.subtotal - item.discountAmount).toFixed(2));
    const dayTax = Number(item.taxAmount.toFixed(2));
    return {
      date: item._id,
      orderCount: item.orderCount,
      taxableAmount: dayTaxable,
      taxAmount: dayTax,
    };
  });

  return {
    summary: {
      taxableSales,
      taxAmount,
      taxPercentage,
      totalOrders,
    },
    breakdown,
  };
}

// ─── 8. Discount Report ──────────────────────────────────────────────────────

export async function getDiscountReport(
  params: ReportQueryParams,
): Promise<DiscountReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
  const skip = (page - 1) * limit;

  const matchFilter = {
    createdAt: { $gte: startDate, $lte: endDate },
    discountAmount: { $gt: 0 },
    orderStatus: { $ne: 'cancelled' },
  };

  const [summaryAgg, items, totalCount] = await Promise.all([
    Order.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalDiscountAmount: { $sum: '$discountAmount' },
          discountedOrdersCount: { $sum: 1 },
        },
      },
    ]),

    Order.find(matchFilter)
      .populate('customer', 'name')
      .populate('cashier', 'fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Order.countDocuments(matchFilter),
  ]);

  const rawSummary = summaryAgg[0] || {};
  const totalDiscountAmount = Number((rawSummary.totalDiscountAmount || 0).toFixed(2));
  const discountedOrdersCount = rawSummary.discountedOrdersCount || 0;
  const averageDiscountPerOrder =
    discountedOrdersCount > 0
      ? Number((totalDiscountAmount / discountedOrdersCount).toFixed(2))
      : 0;

  const formattedItems = items.map((o: any) => ({
    date: o.createdAt ? o.createdAt.toISOString().split('T')[0] : '',
    orderNumber: o.orderNumber,
    invoiceNumber: o.invoiceNumber || '—',
    customerName: o.customer?.name || 'Walk-in Customer',
    cashierName: o.cashier?.fullName || 'Cashier',
    subtotal: Number(o.subtotal.toFixed(2)),
    discountAmount: Number(o.discountAmount.toFixed(2)),
    grandTotal: Number(o.grandTotal.toFixed(2)),
  }));

  return {
    summary: {
      totalDiscountAmount,
      discountedOrdersCount,
      averageDiscountPerOrder,
    },
    items: formattedItems,
    pagination: {
      totalItems: totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit) || 1,
    },
  };
}

// ─── 9. Customer Report ──────────────────────────────────────────────────────

export async function getCustomerReport(
  params: ReportQueryParams,
): Promise<CustomerReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
  const skip = (page - 1) * limit;

  const [totalCustomers, newCustomersCount, customerAgg, totalOrdersAgg] = await Promise.all([
    Customer.countDocuments({ status: 'Active' }),

    Customer.countDocuments({
      createdAt: { $gte: startDate, $lte: endDate },
    }),

    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          customer: { $ne: null },
          orderStatus: { $ne: 'cancelled' },
        },
      },
      {
        $group: {
          _id: '$customer',
          orderCount: { $sum: 1 },
          totalSpending: { $sum: '$grandTotal' },
          lastOrderDate: { $max: '$createdAt' },
        },
      },
      {
        $lookup: {
          from: 'customers',
          localField: '_id',
          foreignField: '_id',
          as: 'customerInfo',
        },
      },
      { $unwind: { path: '$customerInfo', preserveNullAndEmptyArrays: true } },
      { $sort: { totalSpending: -1 } },
    ]),

    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          orderStatus: { $ne: 'cancelled' },
        },
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$grandTotal' },
          totalOrders: { $sum: 1 },
        },
      },
    ]),
  ]);

  const activeCustomerCount = customerAgg.length;
  const returningCustomers = Math.max(0, activeCustomerCount - newCustomersCount);

  const rawTotals = totalOrdersAgg[0] || {};
  const totalOrders = rawTotals.totalOrders || 0;
  const totalSales = rawTotals.totalSales || 0;

  const averageOrdersPerCustomer =
    activeCustomerCount > 0 ? Number((totalOrders / activeCustomerCount).toFixed(1)) : 0;
  const averageSpendingPerCustomer =
    activeCustomerCount > 0 ? Number((totalSales / activeCustomerCount).toFixed(2)) : 0;

  const paginatedAgg = customerAgg.slice(skip, skip + limit);

  const customersList = paginatedAgg.map((item) => ({
    id: item._id ? item._id.toString() : 'unknown',
    name: item.customerInfo?.name || 'Registered Customer',
    phone: item.customerInfo?.phone || '—',
    customerType: item.customerInfo?.customerType || 'Registered',
    orderCount: item.orderCount,
    totalSpending: Number(item.totalSpending.toFixed(2)),
    lastOrderDate: item.lastOrderDate ? item.lastOrderDate.toISOString() : undefined,
  }));

  return {
    summary: {
      totalCustomers: totalCustomers || activeCustomerCount,
      newCustomers: newCustomersCount,
      returningCustomers,
      averageOrdersPerCustomer,
      averageSpendingPerCustomer,
    },
    customers: customersList,
    pagination: {
      totalItems: customerAgg.length,
      page,
      limit,
      totalPages: Math.ceil(customerAgg.length / limit) || 1,
    },
  };
}

// ─── 10. Cancelled Orders Report ─────────────────────────────────────────────

export async function getCancelledOrdersReport(
  params: ReportQueryParams,
): Promise<CancelledOrdersReportResponse> {
  const { startDate, endDate } = getReportDateRange(
    params.period,
    params.startDate,
    params.endDate,
  );
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
  const skip = (page - 1) * limit;

  const matchFilter: Record<string, any> = {
    createdAt: { $gte: startDate, $lte: endDate },
    orderStatus: 'cancelled',
  };

  if (params.search) {
    matchFilter.$or = [
      { orderNumber: { $regex: params.search, $options: 'i' } },
      { invoiceNumber: { $regex: params.search, $options: 'i' } },
    ];
  }

  const [items, totalCount, totalAmountAgg] = await Promise.all([
    Order.find(matchFilter)
      .populate('customer', 'name')
      .populate('cashier', 'fullName')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Order.countDocuments(matchFilter),

    Order.aggregate([
      { $match: matchFilter },
      { $group: { _id: null, totalAmount: { $sum: '$grandTotal' } } },
    ]),
  ]);

  const totalAmount = Number((totalAmountAgg[0]?.totalAmount || 0).toFixed(2));

  const formattedItems = items.map((o: any) => ({
    _id: o._id.toString(),
    orderNumber: o.orderNumber,
    invoiceNumber: o.invoiceNumber || '—',
    customerName: o.customer?.name || 'Walk-in Customer',
    cashierName: o.cashier?.fullName || 'Cashier',
    amount: Number(o.grandTotal.toFixed(2)),
    cancellationReason: o.notes || 'Order cancelled by staff',
    cancelledBy: o.cashier?.fullName || 'Authorized Staff',
    cancelledAt: o.updatedAt ? o.updatedAt.toISOString() : o.createdAt.toISOString(),
  }));

  return {
    items: formattedItems,
    totalCount,
    totalAmount,
    pagination: {
      totalItems: totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit) || 1,
    },
  };
}

// ─── Export to CSV Helper ────────────────────────────────────────────────────

export function exportReportToCSV(reportType: string, data: any): string {
  const rows: string[] = [];

  const escapeCSV = (val: any) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  if (reportType === 'sales') {
    rows.push('Date,Sales (INR),Orders,Subtotal,Tax,Discount');
    (data.trend || []).forEach((t: any) => {
      rows.push(
        [
          escapeCSV(t.date || t.label),
          t.sales,
          t.orders,
          t.subtotal,
          t.taxAmount,
          t.discountAmount,
        ].join(','),
      );
    });
  } else if (reportType === 'orders') {
    rows.push(
      'Order Number,Invoice Number,Customer,Cashier,Items,Subtotal,Discount,Tax,Grand Total,Order Status,Payment Method,Date',
    );
    (data.items || []).forEach((i: any) => {
      rows.push(
        [
          escapeCSV(i.orderNumber),
          escapeCSV(i.invoiceNumber),
          escapeCSV(i.customerName),
          escapeCSV(i.cashierName),
          i.itemCount,
          i.subtotal,
          i.discountAmount,
          i.taxAmount,
          i.grandTotal,
          escapeCSV(i.orderStatus),
          escapeCSV(i.paymentMethod),
          escapeCSV(i.createdAt),
        ].join(','),
      );
    });
  } else if (reportType === 'items') {
    rows.push('Menu Item,Category,Quantity Sold,Revenue (INR),Share (%)');
    (data.items || []).forEach((i: any) => {
      rows.push(
        [
          escapeCSV(i.name),
          escapeCSV(i.categoryName),
          i.quantitySold,
          i.revenue,
          i.percentageOfSales,
        ].join(','),
      );
    });
  } else if (reportType === 'categories') {
    rows.push('Category,Quantity Sold,Revenue (INR),Share (%)');
    (data.categories || []).forEach((c: any) => {
      rows.push([escapeCSV(c.name), c.quantitySold, c.revenue, c.percentageOfSales].join(','));
    });
  } else if (reportType === 'cashiers') {
    rows.push('Cashier Name,Email,Orders Processed,Total Sales (INR),Average Order Value (INR)');
    (data.cashiers || []).forEach((c: any) => {
      rows.push(
        [
          escapeCSV(c.fullName),
          escapeCSV(c.email),
          c.orderCount,
          c.totalSales,
          c.averageOrderValue,
        ].join(','),
      );
    });
  } else if (reportType === 'payments') {
    rows.push('Payment Method,Transactions,Total Amount (INR),Share (%)');
    (data.methods || []).forEach((p: any) => {
      rows.push([escapeCSV(p.label), p.transactionCount, p.totalAmount, p.percentage].join(','));
    });
  } else if (reportType === 'tax') {
    rows.push('Date,Orders,Taxable Amount (INR),GST Amount (INR)');
    (data.breakdown || []).forEach((t: any) => {
      rows.push([escapeCSV(t.date), t.orderCount, t.taxableAmount, t.taxAmount].join(','));
    });
  } else if (reportType === 'discounts') {
    rows.push(
      'Date,Order Number,Invoice Number,Customer,Cashier,Subtotal,Discount Amount,Grand Total',
    );
    (data.items || []).forEach((d: any) => {
      rows.push(
        [
          escapeCSV(d.date),
          escapeCSV(d.orderNumber),
          escapeCSV(d.invoiceNumber),
          escapeCSV(d.customerName),
          escapeCSV(d.cashierName),
          d.subtotal,
          d.discountAmount,
          d.grandTotal,
        ].join(','),
      );
    });
  } else if (reportType === 'customers') {
    rows.push('Customer Name,Phone,Type,Orders Placed,Total Spending (INR),Last Order Date');
    (data.customers || []).forEach((c: any) => {
      rows.push(
        [
          escapeCSV(c.name),
          escapeCSV(c.phone),
          escapeCSV(c.customerType),
          c.orderCount,
          c.totalSpending,
          escapeCSV(c.lastOrderDate || '—'),
        ].join(','),
      );
    });
  } else if (reportType === 'cancelled-orders') {
    rows.push(
      'Order Number,Invoice Number,Customer,Cashier,Amount (INR),Cancellation Reason,Cancelled By,Cancelled Date',
    );
    (data.items || []).forEach((c: any) => {
      rows.push(
        [
          escapeCSV(c.orderNumber),
          escapeCSV(c.invoiceNumber),
          escapeCSV(c.customerName),
          escapeCSV(c.cashierName),
          c.amount,
          escapeCSV(c.cancellationReason),
          escapeCSV(c.cancelledBy),
          escapeCSV(c.cancelledAt),
        ].join(','),
      );
    });
  }

  return rows.join('\n');
}
