export type ReportPeriod =
  | 'today'
  | 'yesterday'
  | '7days'
  | '30days'
  | 'thisMonth'
  | 'lastMonth'
  | 'custom';

export interface ReportQueryParams {
  period?: ReportPeriod;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  cashier?: string;
  customer?: string;
  status?: string;
  paymentMethod?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  format?: 'json' | 'csv';
}

export interface SalesReportSummary {
  totalSales: number;
  totalOrders: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  netSales: number;
  averageOrderValue: number;
}

export interface SalesReportTrendPoint {
  label: string;
  date?: string;
  sales: number;
  orders: number;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
}

export interface SalesReportResponse {
  summary: SalesReportSummary;
  trend: SalesReportTrendPoint[];
}

export interface OrderReportSummary {
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  pendingOrders: number;
  preparingOrders: number;
  readyOrders: number;
  servedOrders: number;
}

export interface OrderReportItem {
  _id: string;
  orderNumber: string;
  invoiceNumber: string;
  customerName: string;
  cashierName: string;
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  grandTotal: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
}

export interface OrderReportResponse {
  summary: OrderReportSummary;
  items: OrderReportItem[];
  pagination: {
    totalItems: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ItemSalesReportItem {
  id: string;
  name: string;
  categoryName: string;
  quantitySold: number;
  revenue: number;
  percentageOfSales: number;
}

export interface ItemSalesReportResponse {
  items: ItemSalesReportItem[];
  totalQuantity: number;
  totalRevenue: number;
  pagination: {
    totalItems: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CategorySalesReportItem {
  id: string;
  name: string;
  quantitySold: number;
  revenue: number;
  percentageOfSales: number;
}

export interface CategorySalesReportResponse {
  categories: CategorySalesReportItem[];
  totalQuantity: number;
  totalRevenue: number;
}

export interface CashierSalesReportItem {
  id: string;
  fullName: string;
  email: string;
  orderCount: number;
  totalSales: number;
  averageOrderValue: number;
}

export interface CashierSalesReportResponse {
  cashiers: CashierSalesReportItem[];
  totalOrders: number;
  totalSales: number;
}

export interface PaymentReportItem {
  id?: string;
  method: string;
  label: string;
  transactionCount: number;
  totalAmount: number;
  percentage: number;
}

export interface PaymentReportResponse {
  methods: PaymentReportItem[];
  totalTransactions: number;
  totalAmount: number;
}

export interface TaxReportSummary {
  taxableSales: number;
  taxAmount: number;
  taxPercentage: number;
  totalOrders: number;
}

export interface TaxReportItem {
  id?: string;
  date: string;
  orderCount: number;
  taxableAmount: number;
  taxAmount: number;
}

export interface TaxReportResponse {
  summary: TaxReportSummary;
  breakdown: TaxReportItem[];
}

export interface DiscountReportSummary {
  totalDiscountAmount: number;
  discountedOrdersCount: number;
  averageDiscountPerOrder: number;
}

export interface DiscountReportItem {
  id?: string;
  _id?: string;
  date: string;
  orderNumber: string;
  invoiceNumber: string;
  customerName: string;
  cashierName: string;
  subtotal: number;
  discountAmount: number;
  grandTotal: number;
}

export interface DiscountReportResponse {
  summary: DiscountReportSummary;
  items: DiscountReportItem[];
  pagination: {
    totalItems: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CustomerReportSummary {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  averageOrdersPerCustomer: number;
  averageSpendingPerCustomer: number;
}

export interface CustomerReportItem {
  id: string;
  name: string;
  phone: string;
  customerType: string;
  orderCount: number;
  totalSpending: number;
  lastOrderDate?: string;
}

export interface CustomerReportResponse {
  summary: CustomerReportSummary;
  customers: CustomerReportItem[];
  pagination: {
    totalItems: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CancelledOrderReportItem {
  _id: string;
  orderNumber: string;
  invoiceNumber: string;
  customerName: string;
  cashierName: string;
  amount: number;
  cancellationReason: string;
  cancelledBy: string;
  cancelledAt: string;
}

export interface CancelledOrdersReportResponse {
  items: CancelledOrderReportItem[];
  totalCount: number;
  totalAmount: number;
  pagination: {
    totalItems: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
