/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Layers,
  Users,
  CreditCard,
  Receipt,
  Tag,
  UserCheck,
  XCircle,
  FileBarChart2,
} from 'lucide-react';
import { reportsApi, categoriesApi } from '../api/index';
import { useAuth } from '../contexts/AuthContext';
import { ReportFilters } from '../components/reports/ReportFilters';
import { ReportCard } from '../components/reports/ReportCard';
import { ReportTable } from '../components/reports/ReportTable';
import { ReportPagination } from '../components/reports/ReportPagination';
import {
  SalesTrendChart,
  PaymentDistributionChart,
  CategoryComparisonChart,
} from '../components/reports/ReportCharts';
import type {
  ReportQueryParams,
  OrderReportItem,
  ItemSalesReportItem,
  CategorySalesReportItem,
  CashierSalesReportItem,
  DiscountReportItem,
  CustomerReportItem,
  CancelledOrderReportItem,
} from '@restaurant-pos/types';

export type ReportTab =
  | 'sales'
  | 'orders'
  | 'items'
  | 'categories'
  | 'cashiers'
  | 'payments'
  | 'tax'
  | 'discounts'
  | 'customers'
  | 'cancelled';

export const ReportsPage: React.FC = () => {
  const { user } = useAuth();
  const rawRole = typeof user?.role === 'string' ? user.role : (user?.role as any)?.name;
  const userRole = (rawRole || 'cashier').toLowerCase();

  const [activeTab, setActiveTab] = useState<ReportTab>('sales');

  const [params, setParams] = useState<ReportQueryParams>({
    period: 'today',
    page: 1,
    limit: 20,
  });

  const [isExporting, setIsExporting] = useState(false);

  // Fetch categories for item report filter
  const { data: categoriesData } = useQuery({
    queryKey: ['categories-list'],
    queryFn: () => categoriesApi.getCategories(),
  });

  const categoriesList = (categoriesData?.data?.items || []).map((c: any) => ({
    id: c._id || c.id,
    name: c.name,
  }));

  const handleParamsChange = (newParams: Partial<ReportQueryParams>) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  };

  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      const apiTabMap: Record<ReportTab, string> = {
        sales: 'sales',
        orders: 'orders',
        items: 'items',
        categories: 'categories',
        cashiers: 'cashiers',
        payments: 'payments',
        tax: 'tax',
        discounts: 'discounts',
        customers: 'customers',
        cancelled: 'cancelled-orders',
      };
      await reportsApi.downloadCSV(apiTabMap[activeTab], params);
    } catch (err) {
      console.error('Failed to export CSV', err);
    } finally {
      setIsExporting(false);
    }
  };

  // ─── 1. Sales Report Query ──────────────────────────────────────────────────
  const salesQuery = useQuery({
    queryKey: ['report-sales', params],
    queryFn: () => reportsApi.getSalesReport(params),
    enabled: activeTab === 'sales',
  });

  // ─── 2. Order Report Query ──────────────────────────────────────────────────
  const ordersQuery = useQuery({
    queryKey: ['report-orders', params],
    queryFn: () => reportsApi.getOrderReport(params),
    enabled: activeTab === 'orders',
  });

  // ─── 3. Item Sales Report Query ─────────────────────────────────────────────
  const itemsQuery = useQuery({
    queryKey: ['report-items', params],
    queryFn: () => reportsApi.getItemSalesReport(params),
    enabled: activeTab === 'items',
  });

  // ─── 4. Category Sales Report Query ────────────────────────────────────────
  const categoryQuery = useQuery({
    queryKey: ['report-categories', params],
    queryFn: () => reportsApi.getCategorySalesReport(params),
    enabled: activeTab === 'categories',
  });

  // ─── 5. Cashier Sales Report Query (Admin / Manager) ────────────────────────
  const cashierQuery = useQuery({
    queryKey: ['report-cashiers', params],
    queryFn: () => reportsApi.getCashierSalesReport(params),
    enabled: activeTab === 'cashiers' && ['admin', 'manager'].includes(userRole),
  });

  // ─── 6. Payment Report Query ────────────────────────────────────────────────
  const paymentQuery = useQuery({
    queryKey: ['report-payments', params],
    queryFn: () => reportsApi.getPaymentReport(params),
    enabled: activeTab === 'payments',
  });

  // ─── 7. Tax Report Query ────────────────────────────────────────────────────
  const taxQuery = useQuery({
    queryKey: ['report-tax', params],
    queryFn: () => reportsApi.getTaxReport(params),
    enabled: activeTab === 'tax',
  });

  // ─── 8. Discount Report Query ───────────────────────────────────────────────
  const discountQuery = useQuery({
    queryKey: ['report-discounts', params],
    queryFn: () => reportsApi.getDiscountReport(params),
    enabled: activeTab === 'discounts',
  });

  // ─── 9. Customer Report Query ───────────────────────────────────────────────
  const customerQuery = useQuery({
    queryKey: ['report-customers', params],
    queryFn: () => reportsApi.getCustomerReport(params),
    enabled: activeTab === 'customers',
  });

  // ─── 10. Cancelled Orders Report Query ──────────────────────────────────────
  const cancelledQuery = useQuery({
    queryKey: ['report-cancelled', params],
    queryFn: () => reportsApi.getCancelledOrdersReport(params),
    enabled: activeTab === 'cancelled' && userRole !== 'kitchen',
  });

  const getCurrentQuery = () => {
    switch (activeTab) {
      case 'sales':
        return salesQuery;
      case 'orders':
        return ordersQuery;
      case 'items':
        return itemsQuery;
      case 'categories':
        return categoryQuery;
      case 'cashiers':
        return cashierQuery;
      case 'payments':
        return paymentQuery;
      case 'tax':
        return taxQuery;
      case 'discounts':
        return discountQuery;
      case 'customers':
        return customerQuery;
      case 'cancelled':
        return cancelledQuery;
    }
  };

  const activeQuery = getCurrentQuery();

  const tabList: Array<{ id: ReportTab; label: string; icon: any; restrictedRoles?: string[] }> = [
    { id: 'sales', label: 'Sales', icon: TrendingUp },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'items', label: 'Item Sales', icon: Package },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'cashiers', label: 'Cashiers', icon: Users, restrictedRoles: ['cashier', 'kitchen', 'waiter'] },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'tax', label: 'Tax', icon: Receipt },
    { id: 'discounts', label: 'Discounts', icon: Tag },
    { id: 'customers', label: 'Customers', icon: UserCheck },
    { id: 'cancelled', label: 'Cancelled Orders', icon: XCircle, restrictedRoles: ['kitchen'] },
  ];

  const visibleTabs = tabList.filter(
    (tab) => !tab.restrictedRoles || !tab.restrictedRoles.includes(userRole)
  );

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Title & Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-2 border-b border-slate-200 gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FileBarChart2 className="w-7 h-7 text-blue-600" />
            Reports & Advanced Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time business performance analytics backed by server-side aggregation.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 scrollbar-none whitespace-nowrap max-w-full">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setParams((prev) => ({ ...prev, page: 1, search: undefined }));
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Global Filter Bar */}
      <ReportFilters
        params={params}
        onParamsChange={handleParamsChange}
        onRefresh={() => activeQuery?.refetch()}
        onExport={handleExportCSV}
        isFetching={activeQuery?.isFetching}
        isExporting={isExporting}
        showSearch={['orders', 'items', 'cancelled'].includes(activeTab)}
        showCategoryFilter={activeTab === 'items'}
        showStatusFilter={activeTab === 'orders'}
        showPaymentMethodFilter={['orders', 'payments'].includes(activeTab)}
        categoriesList={categoriesList}
      />

      {/* TAB CONTENT SECTIONS */}

      {/* ─── 1. Sales Report Tab ────────────────────────────────────────────── */}
      {activeTab === 'sales' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Summary Cards */}
          {salesQuery.data?.summary && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <ReportCard
                title="Total Sales"
                value={`₹${salesQuery.data.summary.totalSales.toLocaleString('en-IN')}`}
                subtext="Gross Revenue"
                icon={<TrendingUp className="w-6 h-6" />}
                color="blue"
              />
              <ReportCard
                title="Total Orders"
                value={salesQuery.data.summary.totalOrders}
                subtext="Paid Transactions"
                icon={<ShoppingBag className="w-6 h-6" />}
                color="emerald"
              />
              <ReportCard
                title="Average Order Value"
                value={`₹${salesQuery.data.summary.averageOrderValue.toLocaleString('en-IN')}`}
                subtext="Per Order"
                icon={<Receipt className="w-6 h-6" />}
                color="purple"
              />
              <ReportCard
                title="Tax Collected"
                value={`₹${salesQuery.data.summary.taxAmount.toLocaleString('en-IN')}`}
                subtext={`Discounts: ₹${salesQuery.data.summary.discountAmount}`}
                icon={<Tag className="w-6 h-6" />}
                color="indigo"
              />
            </div>
          )}

          {/* Sales Trend Visual Chart */}
          {salesQuery.data?.trend && <SalesTrendChart data={salesQuery.data.trend} />}
        </div>
      )}

      {/* ─── 2. Order Report Tab ────────────────────────────────────────────── */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {ordersQuery.data?.summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <div className="bg-slate-900 text-white p-3 rounded-2xl text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total</span>
                <p className="text-xl font-extrabold">{ordersQuery.data.summary.totalOrders}</p>
              </div>
              <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-3 rounded-2xl text-center">
                <span className="text-[10px] uppercase font-bold">Completed</span>
                <p className="text-xl font-extrabold">{ordersQuery.data.summary.completedOrders}</p>
              </div>
              <div className="bg-amber-50 text-amber-800 border border-amber-200 p-3 rounded-2xl text-center">
                <span className="text-[10px] uppercase font-bold">Pending</span>
                <p className="text-xl font-extrabold">{ordersQuery.data.summary.pendingOrders}</p>
              </div>
              <div className="bg-blue-50 text-blue-800 border border-blue-200 p-3 rounded-2xl text-center">
                <span className="text-[10px] uppercase font-bold">Preparing</span>
                <p className="text-xl font-extrabold">{ordersQuery.data.summary.preparingOrders}</p>
              </div>
              <div className="bg-indigo-50 text-indigo-800 border border-indigo-200 p-3 rounded-2xl text-center">
                <span className="text-[10px] uppercase font-bold">Ready</span>
                <p className="text-xl font-extrabold">{ordersQuery.data.summary.readyOrders}</p>
              </div>
              <div className="bg-purple-50 text-purple-800 border border-purple-200 p-3 rounded-2xl text-center">
                <span className="text-[10px] uppercase font-bold">Served</span>
                <p className="text-xl font-extrabold">{ordersQuery.data.summary.servedOrders}</p>
              </div>
              <div className="bg-red-50 text-red-800 border border-red-200 p-3 rounded-2xl text-center">
                <span className="text-[10px] uppercase font-bold">Cancelled</span>
                <p className="text-xl font-extrabold">{ordersQuery.data.summary.cancelledOrders}</p>
              </div>
            </div>
          )}

          <ReportTable<OrderReportItem>
            columns={[
              { header: 'Order #', accessorKey: 'orderNumber' },
              { header: 'Invoice #', accessorKey: 'invoiceNumber' },
              { header: 'Customer', accessorKey: 'customerName' },
              { header: 'Cashier', accessorKey: 'cashierName' },
              { header: 'Items', accessorKey: 'itemCount', align: 'center' },
              {
                header: 'Total Amount',
                cell: (item) => <span className="font-bold text-slate-900">₹{item.grandTotal.toLocaleString('en-IN')}</span>,
                align: 'right',
              },
              {
                header: 'Order Status',
                cell: (item) => (
                  <span className={`px-2 py-0.5 font-bold uppercase text-[10px] rounded-md ${item.orderStatus === 'completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : item.orderStatus === 'cancelled'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                    {item.orderStatus}
                  </span>
                ),
                align: 'center',
              },
            ]}
            data={ordersQuery.data?.items || []}
            isLoading={ordersQuery.isLoading}
            isError={ordersQuery.isError}
          />

          {ordersQuery.data?.pagination && (
            <ReportPagination
              currentPage={ordersQuery.data.pagination.page}
              totalPages={ordersQuery.data.pagination.totalPages}
              totalItems={ordersQuery.data.pagination.totalItems}
              pageSize={ordersQuery.data.pagination.limit}
              onPageChange={(page) => handleParamsChange({ page })}
              onPageSizeChange={(limit) => handleParamsChange({ limit, page: 1 })}
            />
          )}
        </div>
      )}

      {/* ─── 3. Item Sales Report Tab ───────────────────────────────────────── */}
      {activeTab === 'items' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <ReportTable<ItemSalesReportItem>
            columns={[
              { header: 'Menu Item', accessorKey: 'name', sortKey: 'name' },
              { header: 'Category', accessorKey: 'categoryName' },
              { header: 'Qty Sold', accessorKey: 'quantitySold', sortKey: 'quantitySold', align: 'center' },
              {
                header: 'Revenue',
                sortKey: 'revenue',
                cell: (item) => <span className="font-bold text-blue-600">₹{item.revenue.toLocaleString('en-IN')}</span>,
                align: 'right',
              },
              {
                header: 'Sales Share',
                cell: (item) => <span className="font-mono text-slate-600 font-semibold">{item.percentageOfSales}%</span>,
                align: 'right',
              },
            ]}
            data={itemsQuery.data?.items || []}
            isLoading={itemsQuery.isLoading}
            isError={itemsQuery.isError}
            sortBy={params.sortBy}
            sortOrder={params.sortOrder}
            onSortChange={(sortKey) =>
              handleParamsChange({
                sortBy: sortKey,
                sortOrder: params.sortBy === sortKey && params.sortOrder === 'desc' ? 'asc' : 'desc',
              })
            }
          />

          {itemsQuery.data?.pagination && (
            <ReportPagination
              currentPage={itemsQuery.data.pagination.page}
              totalPages={itemsQuery.data.pagination.totalPages}
              totalItems={itemsQuery.data.pagination.totalItems}
              pageSize={itemsQuery.data.pagination.limit}
              onPageChange={(page) => handleParamsChange({ page })}
              onPageSizeChange={(limit) => handleParamsChange({ limit, page: 1 })}
            />
          )}
        </div>
      )}

      {/* ─── 4. Category Sales Report Tab ───────────────────────────────────── */}
      {activeTab === 'categories' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {categoryQuery.data?.categories && (
            <CategoryComparisonChart categories={categoryQuery.data.categories} />
          )}

          <ReportTable<CategorySalesReportItem>
            columns={[
              { header: 'Category Name', accessorKey: 'name' },
              { header: 'Items Sold', accessorKey: 'quantitySold', align: 'center' },
              {
                header: 'Total Revenue',
                cell: (c) => <span className="font-bold text-slate-900">₹{c.revenue.toLocaleString('en-IN')}</span>,
                align: 'right',
              },
              {
                header: 'Revenue Share',
                cell: (c) => <span className="font-mono font-bold text-blue-600">{c.percentageOfSales}%</span>,
                align: 'right',
              },
            ]}
            data={categoryQuery.data?.categories || []}
            isLoading={categoryQuery.isLoading}
            isError={categoryQuery.isError}
          />
        </div>
      )}

      {/* ─── 5. Cashier Sales Report Tab (Admin/Manager) ─────────────────────── */}
      {activeTab === 'cashiers' && ['admin', 'manager'].includes(userRole) && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <ReportTable<CashierSalesReportItem>
            columns={[
              { header: 'Cashier Name', accessorKey: 'fullName' },
              { header: 'Email', accessorKey: 'email' },
              { header: 'Orders Processed', accessorKey: 'orderCount', align: 'center' },
              {
                header: 'Total Sales',
                cell: (c) => <span className="font-bold text-emerald-700">₹{c.totalSales.toLocaleString('en-IN')}</span>,
                align: 'right',
              },
              {
                header: 'Avg Order Value',
                cell: (c) => <span className="font-mono">₹{c.averageOrderValue.toLocaleString('en-IN')}</span>,
                align: 'right',
              },
            ]}
            data={cashierQuery.data?.cashiers || []}
            isLoading={cashierQuery.isLoading}
            isError={cashierQuery.isError}
          />
        </div>
      )}

      {/* ─── 6. Payment Report Tab ──────────────────────────────────────────── */}
      {activeTab === 'payments' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {paymentQuery.data?.methods && (
            <PaymentDistributionChart methods={paymentQuery.data.methods} />
          )}

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between text-sm">
            <span className="font-bold text-slate-700">Total Valid Payments Received:</span>
            <span className="text-xl font-extrabold text-emerald-600">
              ₹{(paymentQuery.data?.totalAmount || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      )}

      {/* ─── 7. Tax Report Tab ──────────────────────────────────────────────── */}
      {activeTab === 'tax' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {taxQuery.data?.summary && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <ReportCard
                title="Taxable Sales"
                value={`₹${taxQuery.data.summary.taxableSales.toLocaleString('en-IN')}`}
                subtext="Base Net Amount"
                icon={<Receipt className="w-6 h-6" />}
                color="blue"
              />
              <ReportCard
                title="GST Collected"
                value={`₹${taxQuery.data.summary.taxAmount.toLocaleString('en-IN')}`}
                subtext={`Standard ${taxQuery.data.summary.taxPercentage}% Rate`}
                icon={<Tag className="w-6 h-6" />}
                color="emerald"
              />
              <ReportCard
                title="Total Taxed Orders"
                value={taxQuery.data.summary.totalOrders}
                subtext="Completed Transactions"
                icon={<ShoppingBag className="w-6 h-6" />}
                color="purple"
              />
            </div>
          )}
        </div>
      )}

      {/* ─── 8. Discount Report Tab ─────────────────────────────────────────── */}
      {activeTab === 'discounts' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {discountQuery.data?.summary && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <ReportCard
                title="Total Discounts"
                value={`₹${discountQuery.data.summary.totalDiscountAmount.toLocaleString('en-IN')}`}
                subtext="Total Price Reductions"
                icon={<Tag className="w-6 h-6" />}
                color="amber"
              />
              <ReportCard
                title="Discounted Orders"
                value={discountQuery.data.summary.discountedOrdersCount}
                subtext="Orders with Discount"
                icon={<ShoppingBag className="w-6 h-6" />}
                color="blue"
              />
              <ReportCard
                title="Avg Discount / Order"
                value={`₹${discountQuery.data.summary.averageDiscountPerOrder.toLocaleString('en-IN')}`}
                subtext="Per Discounted Order"
                icon={<Receipt className="w-6 h-6" />}
                color="purple"
              />
            </div>
          )}

          <ReportTable<DiscountReportItem>
            columns={[
              { header: 'Date', accessorKey: 'date' },
              { header: 'Order #', accessorKey: 'orderNumber' },
              { header: 'Invoice #', accessorKey: 'invoiceNumber' },
              { header: 'Customer', accessorKey: 'customerName' },
              { header: 'Subtotal', cell: (d) => `₹${d.subtotal}`, align: 'right' },
              {
                header: 'Discount Given',
                cell: (d) => <span className="font-bold text-amber-600">- ₹{d.discountAmount}</span>,
                align: 'right',
              },
              {
                header: 'Grand Total',
                cell: (d) => <span className="font-bold text-slate-900">₹{d.grandTotal}</span>,
                align: 'right',
              },
            ]}
            data={discountQuery.data?.items || []}
            isLoading={discountQuery.isLoading}
            isError={discountQuery.isError}
          />
        </div>
      )}

      {/* ─── 9. Customer Report Tab ─────────────────────────────────────────── */}
      {activeTab === 'customers' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {customerQuery.data?.summary && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <ReportCard
                title="Total Active Customers"
                value={customerQuery.data.summary.totalCustomers}
                icon={<UserCheck className="w-6 h-6" />}
                color="blue"
              />
              <ReportCard
                title="New Customers"
                value={customerQuery.data.summary.newCustomers}
                subtext={`Returning: ${customerQuery.data.summary.returningCustomers}`}
                icon={<Users className="w-6 h-6" />}
                color="emerald"
              />
              <ReportCard
                title="Avg Orders / Customer"
                value={customerQuery.data.summary.averageOrdersPerCustomer}
                icon={<ShoppingBag className="w-6 h-6" />}
                color="purple"
              />
              <ReportCard
                title="Avg Spending / Customer"
                value={`₹${customerQuery.data.summary.averageSpendingPerCustomer.toLocaleString('en-IN')}`}
                icon={<TrendingUp className="w-6 h-6" />}
                color="indigo"
              />
            </div>
          )}

          <ReportTable<CustomerReportItem>
            columns={[
              { header: 'Customer Name', accessorKey: 'name' },
              { header: 'Phone', accessorKey: 'phone' },
              { header: 'Type', accessorKey: 'customerType' },
              { header: 'Orders Placed', accessorKey: 'orderCount', align: 'center' },
              {
                header: 'Total Spending',
                cell: (c) => <span className="font-bold text-blue-600">₹{c.totalSpending.toLocaleString('en-IN')}</span>,
                align: 'right',
              },
            ]}
            data={customerQuery.data?.customers || []}
            isLoading={customerQuery.isLoading}
            isError={customerQuery.isError}
          />
        </div>
      )}

      {/* ─── 10. Cancelled Orders Report Tab ───────────────────────────────── */}
      {activeTab === 'cancelled' && userRole !== 'kitchen' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <ReportTable<CancelledOrderReportItem>
            columns={[
              { header: 'Order #', accessorKey: 'orderNumber' },
              { header: 'Invoice #', accessorKey: 'invoiceNumber' },
              { header: 'Customer', accessorKey: 'customerName' },
              { header: 'Cashier', accessorKey: 'cashierName' },
              {
                header: 'Cancelled Amount',
                cell: (c) => <span className="font-bold text-red-600">₹{c.amount.toLocaleString('en-IN')}</span>,
                align: 'right',
              },
              { header: 'Reason', accessorKey: 'cancellationReason' },
              { header: 'Cancelled At', cell: (c) => new Date(c.cancelledAt).toLocaleString() },
            ]}
            data={cancelledQuery.data?.items || []}
            isLoading={cancelledQuery.isLoading}
            isError={cancelledQuery.isError}
          />
        </div>
      )}
    </div>
  );
};
