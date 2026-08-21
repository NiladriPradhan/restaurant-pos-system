import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { dashboardApi } from '../api/dashboard.api';
import type { DashboardPeriod } from '@restaurant-pos/types';
import {
  DashboardHeader,
  SummaryCards,
  SalesChart,
  OrderStatistics,
  TopSellingItems,
  CategorySales,
  PaymentBreakdown,
  RecentOrdersTable,
  QuickActions,
} from '../components/dashboard';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const userRole = (user?.role || 'admin').toLowerCase();
  const userName = user?.fullName || user?.email?.split('@')[0] || 'User';

  // Filters State
  const [period, setPeriod] = useState<DashboardPeriod>('today');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const filterParams = {
    period,
    startDate: period === 'custom' ? startDate : undefined,
    endDate: period === 'custom' ? endDate : undefined,
  };

  // Visibility flags based on RBAC safety rules
  const showFinancials = !['kitchen', 'waiter'].includes(userRole);
  const showCategorySales = ['admin', 'manager'].includes(userRole);
  const showTopItems = ['admin', 'manager'].includes(userRole);
  const showPaymentBreakdown = ['admin', 'manager', 'cashier'].includes(userRole);
  const showSalesChart = ['admin', 'manager', 'cashier'].includes(userRole);

  // 1. Dashboard Summary Query
  const summaryQuery = useQuery({
    queryKey: ['dashboard', 'summary', period, startDate, endDate],
    queryFn: () => dashboardApi.getSummary(filterParams),
    refetchInterval: 30000,
    staleTime: 15000,
  });

  // 2. Sales Chart Query
  const salesChartQuery = useQuery({
    queryKey: ['dashboard', 'sales', period, startDate, endDate],
    queryFn: () => dashboardApi.getSalesChart(filterParams),
    enabled: showSalesChart,
    refetchInterval: 30000,
    staleTime: 15000,
  });

  // 3. Order Statistics Query
  const orderStatsQuery = useQuery({
    queryKey: ['dashboard', 'orders', period, startDate, endDate],
    queryFn: () => dashboardApi.getOrderStatistics(filterParams),
    refetchInterval: 30000,
    staleTime: 15000,
  });

  // 4. Top Selling Items Query
  const topItemsQuery = useQuery({
    queryKey: ['dashboard', 'top-items', period, startDate, endDate],
    queryFn: () => dashboardApi.getTopItems({ ...filterParams, limit: 5 }),
    enabled: showTopItems,
    refetchInterval: 30000,
    staleTime: 15000,
  });

  // 5. Category Sales Query
  const categorySalesQuery = useQuery({
    queryKey: ['dashboard', 'categories', period, startDate, endDate],
    queryFn: () => dashboardApi.getCategorySales(filterParams),
    enabled: showCategorySales,
    refetchInterval: 30000,
    staleTime: 15000,
  });

  // 6. Payment Breakdown Query
  const paymentsQuery = useQuery({
    queryKey: ['dashboard', 'payments', period, startDate, endDate],
    queryFn: () => dashboardApi.getPaymentBreakdown(filterParams),
    enabled: showPaymentBreakdown,
    refetchInterval: 30000,
    staleTime: 15000,
  });

  // 7. Recent Orders Query
  const recentOrdersQuery = useQuery({
    queryKey: ['dashboard', 'recent-orders'],
    queryFn: () => dashboardApi.getRecentOrders(10),
    refetchInterval: 15000,
    staleTime: 10000,
  });

  const isFetching =
    summaryQuery.isFetching ||
    salesChartQuery.isFetching ||
    orderStatsQuery.isFetching ||
    topItemsQuery.isFetching ||
    categorySalesQuery.isFetching ||
    paymentsQuery.isFetching ||
    recentOrdersQuery.isFetching;

  const hasError =
    summaryQuery.isError ||
    salesChartQuery.isError ||
    orderStatsQuery.isError ||
    recentOrdersQuery.isError;

  const handleRefresh = () => {
    summaryQuery.refetch();
    if (showSalesChart) salesChartQuery.refetch();
    orderStatsQuery.refetch();
    if (showTopItems) topItemsQuery.refetch();
    if (showCategorySales) categorySalesQuery.refetch();
    if (showPaymentBreakdown) paymentsQuery.refetch();
    recentOrdersQuery.refetch();
  };

  const handleCustomDateChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Dashboard Header */}
      <DashboardHeader
        userName={userName}
        userRole={userRole}
        period={period}
        onPeriodChange={setPeriod}
        startDate={startDate}
        endDate={endDate}
        onCustomDateChange={handleCustomDateChange}
        onRefresh={handleRefresh}
        isFetching={isFetching}
        lastUpdated={summaryQuery.dataUpdatedAt ? new Date(summaryQuery.dataUpdatedAt) : null}
      />

      {/* Global Error Banner */}
      {hasError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between text-rose-800 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Unable to load complete dashboard data. Please try refreshing.</span>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="px-3 py-1 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {/* Quick Actions Shortcuts */}
      <QuickActions userRole={userRole} />

      {/* Summary KPI Cards */}
      <SummaryCards
        userRole={userRole}
        summaryData={summaryQuery.data}
        orderStatsData={orderStatsQuery.data}
        isLoading={summaryQuery.isLoading || orderStatsQuery.isLoading}
      />

      {/* Sales Chart (Admin, Manager, Cashier) */}
      {showSalesChart && (
        <SalesChart
          data={salesChartQuery.data || []}
          isLoading={salesChartQuery.isLoading}
        />
      )}

      {/* Order Status Breakdown */}
      <OrderStatistics
        stats={orderStatsQuery.data}
        isLoading={orderStatsQuery.isLoading}
      />

      {/* Analytics Grid (Top Items & Category Performance for Admin/Manager) */}
      {showFinancials && (showTopItems || showCategorySales) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {showTopItems && (
            <TopSellingItems
              items={topItemsQuery.data || []}
              isLoading={topItemsQuery.isLoading}
              userRole={userRole}
            />
          )}
          {showCategorySales && (
            <CategorySales
              categories={categorySalesQuery.data || []}
              isLoading={categorySalesQuery.isLoading}
            />
          )}
        </div>
      )}

      {/* Payment Breakdown (Admin, Manager, Cashier) */}
      {showPaymentBreakdown && (
        <PaymentBreakdown
          payments={paymentsQuery.data || []}
          isLoading={paymentsQuery.isLoading}
        />
      )}

      {/* Recent Orders Table */}
      <RecentOrdersTable
        orders={recentOrdersQuery.data || []}
        isLoading={recentOrdersQuery.isLoading}
      />
    </div>
  );
};
