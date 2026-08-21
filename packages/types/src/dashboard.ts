export interface DashboardSummary {
  todaySales: number;
  todayOrders: number;
  completedOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  customers: number;
  averageOrderValue: number;
  previousSales: number;
  previousOrders: number;
  salesGrowth: number;
  ordersGrowth: number;
}

export interface SalesChartDataPoint {
  label: string;
  date?: string;
  sales: number;
  orders: number;
}

export interface OrderStatistics {
  total: number;
  pending: number;
  preparing: number;
  ready: number;
  served: number;
  completed: number;
  cancelled: number;
}

export interface TopSellingItem {
  id: string;
  name: string;
  quantitySold: number;
  revenue: number;
}

export interface CategorySalesData {
  id: string;
  name: string;
  revenue: number;
  itemCount: number;
  percentage: number;
}

export interface PaymentBreakdownItem {
  method: string;
  label: string;
  count: number;
  totalAmount: number;
  percentage: number;
}

export interface RecentOrderSummary {
  _id: string;
  orderNumber: string;
  invoiceNumber: string;
  customerName: string;
  cashierName: string;
  grandTotal: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

export type DashboardPeriod = 'today' | 'yesterday' | '7days' | '30days' | 'custom';
