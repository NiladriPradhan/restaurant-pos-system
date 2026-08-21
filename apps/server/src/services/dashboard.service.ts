/* eslint-disable @typescript-eslint/no-explicit-any */

import { Order, Payment } from '../models/index.js';
import type {
  DashboardSummary,
  SalesChartDataPoint,
  OrderStatistics,
  TopSellingItem,
  CategorySalesData,
  PaymentBreakdownItem,
  RecentOrderSummary,
} from '@restaurant-pos/types';

/**
 * Calculates start, end, and previous period date boundaries.
 */
export function getDateRange(period?: string, startDateStr?: string, endDateStr?: string) {
  const now = new Date();
  let startDate: Date;
  let endDate: Date;
  let prevStartDate: Date;
  let prevEndDate: Date;

  if (period === 'yesterday') {
    startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 1);
    startDate.setHours(0, 0, 0, 0);

    endDate = new Date(startDate);
    endDate.setHours(23, 59, 59, 999);

    prevStartDate = new Date(startDate);
    prevStartDate.setDate(prevStartDate.getDate() - 1);

    prevEndDate = new Date(endDate);
    prevEndDate.setDate(prevEndDate.getDate() - 1);
  } else if (period === '7days') {
    endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);

    startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    const diffTime = endDate.getTime() - startDate.getTime();
    prevEndDate = new Date(startDate.getTime() - 1);
    prevStartDate = new Date(prevEndDate.getTime() - diffTime);
  } else if (period === '30days') {
    endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);

    startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 29);
    startDate.setHours(0, 0, 0, 0);

    const diffTime = endDate.getTime() - startDate.getTime();
    prevEndDate = new Date(startDate.getTime() - 1);
    prevStartDate = new Date(prevEndDate.getTime() - diffTime);
  } else if (period === 'custom' && startDateStr && endDateStr) {
    startDate = new Date(startDateStr);
    startDate.setHours(0, 0, 0, 0);

    endDate = new Date(endDateStr);
    endDate.setHours(23, 59, 59, 999);

    const diffTime = Math.max(endDate.getTime() - startDate.getTime(), 86400000);
    prevEndDate = new Date(startDate.getTime() - 1);
    prevStartDate = new Date(prevEndDate.getTime() - diffTime);
  } else {
    // Default 'today'
    startDate = new Date(now);
    startDate.setHours(0, 0, 0, 0);

    endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);

    prevStartDate = new Date(startDate);
    prevStartDate.setDate(prevStartDate.getDate() - 1);

    prevEndDate = new Date(endDate);
    prevEndDate.setDate(prevEndDate.getDate() - 1);
  }

  return { startDate, endDate, prevStartDate, prevEndDate };
}

// ─── 1. Dashboard Summary ───────────────────────────────────────────────────

export async function getDashboardSummary(
  period?: string,
  startDateStr?: string,
  endDateStr?: string,
): Promise<DashboardSummary> {
  const { startDate, endDate, prevStartDate, prevEndDate } = getDateRange(
    period,
    startDateStr,
    endDateStr,
  );

  // Aggregations for current period
  const [currentSalesAgg, currentCountsAgg, prevSalesAgg, prevCountsAgg, customerAgg] =
    await Promise.all([
      // Current Period Sales & Completed Count (Exclude cancelled & unpaid)
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            orderStatus: { $ne: 'cancelled' },
            paymentStatus: 'paid',
          },
        },
        {
          $group: {
            _id: null,
            totalSales: { $sum: '$grandTotal' },
            completedCount: { $sum: 1 },
          },
        },
      ]),

      // Current Period Order Status Breakdown & Total Created Orders
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: '$orderStatus',
            count: { $sum: 1 },
          },
        },
      ]),

      // Previous Period Sales & Completed Count
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: prevStartDate, $lte: prevEndDate },
            orderStatus: { $ne: 'cancelled' },
            paymentStatus: 'paid',
          },
        },
        {
          $group: {
            _id: null,
            totalSales: { $sum: '$grandTotal' },
            completedCount: { $sum: 1 },
          },
        },
      ]),

      // Previous Period Total Created Orders Count
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: prevStartDate, $lte: prevEndDate },
          },
        },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
          },
        },
      ]),

      // Customer count for current period (non-null customer field count)
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
            customer: { $ne: null },
          },
        },
        {
          $group: {
            _id: '$customer',
          },
        },
        {
          $count: 'customerCount',
        },
      ]),
    ]);

  // Extract totals
  const todaySales = Number((currentSalesAgg[0]?.totalSales || 0).toFixed(2));
  const completedOrders = currentSalesAgg[0]?.completedCount || 0;

  const statusMap = new Map<string, number>();
  let todayOrders = 0;
  for (const item of currentCountsAgg) {
    statusMap.set(item._id, item.count);
    todayOrders += item.count;
  }

  const pendingOrders = (statusMap.get('pending') || 0) + (statusMap.get('preparing') || 0);
  const cancelledOrders = statusMap.get('cancelled') || 0;
  const customers = customerAgg[0]?.customerCount || 0;

  const averageOrderValue =
    completedOrders > 0 ? Number((todaySales / completedOrders).toFixed(2)) : 0;

  const previousSales = Number((prevSalesAgg[0]?.totalSales || 0).toFixed(2));
  const previousOrders = prevCountsAgg[0]?.totalOrders || 0;

  // Growth rates (%)
  let salesGrowth = 0;
  if (previousSales > 0) {
    salesGrowth = Number((((todaySales - previousSales) / previousSales) * 100).toFixed(1));
  } else if (todaySales > 0) {
    salesGrowth = 100;
  }

  let ordersGrowth = 0;
  if (previousOrders > 0) {
    ordersGrowth = Number((((todayOrders - previousOrders) / previousOrders) * 100).toFixed(1));
  } else if (todayOrders > 0) {
    ordersGrowth = 100;
  }

  return {
    todaySales,
    todayOrders,
    completedOrders,
    pendingOrders,
    cancelledOrders,
    customers,
    averageOrderValue,
    previousSales,
    previousOrders,
    salesGrowth,
    ordersGrowth,
  };
}

// ─── 2. Sales Chart Data ─────────────────────────────────────────────────────

export async function getSalesChartData(
  period?: string,
  startDateStr?: string,
  endDateStr?: string,
): Promise<SalesChartDataPoint[]> {
  const { startDate, endDate } = getDateRange(period, startDateStr, endDateStr);

  const isDailyGranularity = period === '7days' || period === '30days' || period === 'custom';

  if (!isDailyGranularity) {
    // Hourly breakdown for Today / Yesterday
    const hourlyAgg = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          orderStatus: { $ne: 'cancelled' },
          paymentStatus: 'paid',
        },
      },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          sales: { $sum: '$grandTotal' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const hourlyMap = new Map<number, { sales: number; orders: number }>();
    for (const h of hourlyAgg) {
      hourlyMap.set(h._id, {
        sales: Number(h.sales.toFixed(2)),
        orders: h.orders,
      });
    }

    const chartPoints: SalesChartDataPoint[] = [];
    for (let hour = 8; hour <= 22; hour++) {
      const data = hourlyMap.get(hour) || { sales: 0, orders: 0 };
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 === 0 ? 12 : hour % 12;
      chartPoints.push({
        label: `${displayHour} ${ampm}`,
        sales: data.sales,
        orders: data.orders,
      });
    }
    return chartPoints;
  } else {
    // Daily breakdown
    const dailyAgg = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          orderStatus: { $ne: 'cancelled' },
          paymentStatus: 'paid',
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sales: { $sum: '$grandTotal' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dailyMap = new Map<string, { sales: number; orders: number }>();
    for (const d of dailyAgg) {
      dailyMap.set(d._id, {
        sales: Number(d.sales.toFixed(2)),
        orders: d.orders,
      });
    }

    const chartPoints: SalesChartDataPoint[] = [];
    const curDate = new Date(startDate);

    while (curDate <= endDate) {
      const dateStr = curDate.toISOString().split('T')[0]!;
      const data = dailyMap.get(dateStr) || { sales: 0, orders: 0 };
      const label = curDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      chartPoints.push({
        label,
        date: dateStr,
        sales: data.sales,
        orders: data.orders,
      });

      curDate.setDate(curDate.getDate() + 1);
    }

    return chartPoints;
  }
}

// ─── 3. Order Statistics ─────────────────────────────────────────────────────

export async function getOrderStatistics(
  period?: string,
  startDateStr?: string,
  endDateStr?: string,
): Promise<OrderStatistics> {
  const { startDate, endDate } = getDateRange(period, startDateStr, endDateStr);

  const agg = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: '$orderStatus',
        count: { $sum: 1 },
      },
    },
  ]);

  const map = new Map<string, number>();
  let total = 0;

  for (const item of agg) {
    map.set(item._id, item.count);
    total += item.count;
  }

  return {
    total,
    pending: map.get('pending') || 0,
    preparing: map.get('preparing') || 0,
    ready: map.get('ready') || 0,
    served: map.get('served') || 0,
    completed: map.get('completed') || 0,
    cancelled: map.get('cancelled') || 0,
  };
}

// ─── 4. Top Selling Items ────────────────────────────────────────────────────

export async function getTopSellingItems(
  period?: string,
  startDateStr?: string,
  endDateStr?: string,
  limit: number = 5,
): Promise<TopSellingItem[]> {
  const { startDate, endDate } = getDateRange(period, startDateStr, endDateStr);

  const agg = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        orderStatus: { $ne: 'cancelled' },
      },
    },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.menuItem',
        name: { $first: '$items.itemName' },
        quantitySold: { $sum: '$items.quantity' },
        revenue: { $sum: '$items.subtotal' },
      },
    },
    { $sort: { quantitySold: -1, revenue: -1 } },
    { $limit: limit },
  ]);

  return agg.map((item) => ({
    id: item._id ? item._id.toString() : item.name,
    name: item.name || 'Unknown Item',
    quantitySold: item.quantitySold,
    revenue: Number(item.revenue.toFixed(2)),
  }));
}

// ─── 5. Category Sales Performance ─────────────────────────────────────────

export async function getCategorySales(
  period?: string,
  startDateStr?: string,
  endDateStr?: string,
): Promise<CategorySalesData[]> {
  const { startDate, endDate } = getDateRange(period, startDateStr, endDateStr);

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
        revenue: { $sum: '$items.subtotal' },
        itemCount: { $sum: '$items.quantity' },
      },
    },
    { $sort: { revenue: -1 } },
  ]);

  const totalRevenue = agg.reduce((sum, item) => sum + item.revenue, 0);

  return agg.map((item) => {
    const revenue = Number(item.revenue.toFixed(2));
    const percentage = totalRevenue > 0 ? Number(((revenue / totalRevenue) * 100).toFixed(1)) : 0;
    return {
      id: item._id.toString(),
      name: item.name,
      revenue,
      itemCount: item.itemCount,
      percentage,
    };
  });
}

// ─── 6. Payment Breakdown ─────────────────────────────────────────────────────

export async function getPaymentBreakdown(
  period?: string,
  startDateStr?: string,
  endDateStr?: string,
): Promise<PaymentBreakdownItem[]> {
  const { startDate, endDate } = getDateRange(period, startDateStr, endDateStr);

  // Aggregate from Payment collection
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

  const methodLabels: Record<string, string> = {
    cash: 'Cash',
    upi: 'UPI',
    card: 'Credit / Debit Card',
    split: 'Split Payment',
  };

  const map = new Map<string, { count: number; totalAmount: number }>();

  // Initialize known methods
  ['cash', 'upi', 'card', 'split'].forEach((m) => map.set(m, { count: 0, totalAmount: 0 }));

  let overallTotal = 0;

  if (paymentAgg.length > 0) {
    for (const item of paymentAgg) {
      const key = item._id ? item._id.toLowerCase() : 'cash';
      const existing = map.get(key) || { count: 0, totalAmount: 0 };
      map.set(key, {
        count: existing.count + item.count,
        totalAmount: existing.totalAmount + item.totalAmount,
      });
      overallTotal += item.totalAmount;
    }
  } else {
    // Fallback to Order collection if no Payment documents exist yet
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
      map.set(key, {
        count: existing.count + item.count,
        totalAmount: existing.totalAmount + item.totalAmount,
      });
      overallTotal += item.totalAmount;
    }
  }

  const result: PaymentBreakdownItem[] = [];

  for (const [method, data] of map.entries()) {
    const totalAmount = Number(data.totalAmount.toFixed(2));
    const percentage =
      overallTotal > 0 ? Number(((totalAmount / overallTotal) * 100).toFixed(1)) : 0;

    result.push({
      method,
      label: methodLabels[method] || method.toUpperCase(),
      count: data.count,
      totalAmount,
      percentage,
    });
  }

  return result;
}

// ─── 7. Recent Orders ─────────────────────────────────────────────────────────

export async function getRecentOrders(limit: number = 10): Promise<RecentOrderSummary[]> {
  const orders = await Order.find()
    .populate('customer', 'name phone')
    .populate('cashier', 'fullName')
    .sort({ createdAt: -1 })
    .limit(limit);

  return orders.map((o) => {
    const customerObj: any = o.customer;
    const cashierObj: any = o.cashier;

    return {
      _id: o._id.toString(),
      orderNumber: o.orderNumber,
      invoiceNumber: o.invoiceNumber || '—',
      customerName: customerObj?.name || 'Walk-in Customer',
      cashierName: cashierObj?.fullName || 'Cashier',
      grandTotal: Number(o.grandTotal.toFixed(2)),
      paymentStatus: o.paymentStatus,
      orderStatus: o.orderStatus,
      createdAt: o.createdAt ? o.createdAt.toISOString() : new Date().toISOString(),
    };
  });
}
