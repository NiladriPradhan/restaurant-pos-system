import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  Users,
  Award,
  Clock,
  ChefHat,
  CheckCircle2,
  AlertCircle,
  UtensilsCrossed,
} from 'lucide-react';
import type { DashboardSummary, OrderStatistics } from '@restaurant-pos/types';

interface SummaryCardsProps {
  userRole: string;
  summaryData?: DashboardSummary;
  orderStatsData?: OrderStatistics;
  isLoading: boolean;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  userRole,
  summaryData,
  orderStatsData,
  isLoading,
}) => {
  const role = userRole.toLowerCase();

  const formatCurrency = (val: number = 0) =>
    `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const renderSkeletonCard = (key: number) => (
    <div
      key={key}
      className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs animate-pulse space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="h-3 w-24 bg-slate-200 rounded-md" />
        <div className="h-9 w-9 bg-slate-200 rounded-xl" />
      </div>
      <div className="h-7 w-32 bg-slate-200 rounded-lg" />
      <div className="h-3 w-20 bg-slate-200 rounded-md" />
    </div>
  );

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => renderSkeletonCard(i))}
      </div>
    );
  }

  /* ── Kitchen View ──────────────────────────────────────────────────────── */
  if (role === 'kitchen') {
    const pending = orderStatsData?.pending || summaryData?.pendingOrders || 0;
    const preparing = orderStatsData?.preparing || 0;
    const ready = orderStatsData?.ready || 0;
    const completed = orderStatsData?.completed || summaryData?.completedOrders || 0;

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pending Orders */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-full -mr-8 -mt-8 pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Pending Orders</span>
            <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{pending}</span>
            <p className="text-xs text-amber-600 font-medium mt-1">Awaiting preparation</p>
          </div>
        </div>

        {/* Preparing Orders */}
        <div className="bg-white p-5 rounded-2xl border border-blue-200 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full -mr-8 -mt-8 pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Preparing Orders</span>
            <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
              <ChefHat className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{preparing}</span>
            <p className="text-xs text-blue-600 font-medium mt-1">Currently on kitchen cook line</p>
          </div>
        </div>

        {/* Ready Orders */}
        <div className="bg-white p-5 rounded-2xl border border-purple-200 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50 rounded-full -mr-8 -mt-8 pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700">Ready for Pickup</span>
            <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{ready}</span>
            <p className="text-xs text-purple-600 font-medium mt-1">Hot & ready to serve</p>
          </div>
        </div>

        {/* Completed Kitchen Orders */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full -mr-8 -mt-8 pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Completed Orders</span>
            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{completed}</span>
            <p className="text-xs text-emerald-600 font-medium mt-1">Full shift kitchen completed</p>
          </div>
        </div>
      </div>
    );
  }

  /* ── Waiter View ──────────────────────────────────────────────────────── */
  if (role === 'waiter') {
    const todayOrders = summaryData?.todayOrders || orderStatsData?.total || 0;
    const activeOrders =
      (orderStatsData?.pending || 0) + (orderStatsData?.preparing || 0) + (orderStatsData?.ready || 0);
    const served = orderStatsData?.served || 0;
    const completed = summaryData?.completedOrders || orderStatsData?.completed || 0;

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Orders */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's Orders</span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{todayOrders}</span>
            <p className="text-xs text-slate-500 font-medium mt-1">Total orders taken today</p>
          </div>
        </div>

        {/* Active Orders */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Active Orders</span>
            <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{activeOrders}</span>
            <p className="text-xs text-amber-600 font-medium mt-1">Pending, cooking or ready</p>
          </div>
        </div>

        {/* Served Orders */}
        <div className="bg-white p-5 rounded-2xl border border-teal-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Served Orders</span>
            <div className="p-2.5 bg-teal-100 text-teal-700 rounded-xl">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{served}</span>
            <p className="text-xs text-teal-600 font-medium mt-1">Delivered to table</p>
          </div>
        </div>

        {/* Completed Orders */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Completed Orders</span>
            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{completed}</span>
            <p className="text-xs text-emerald-600 font-medium mt-1">Billed and paid</p>
          </div>
        </div>
      </div>
    );
  }

  /* ── Cashier View ────────────────────────────────────────────────────── */
  if (role === 'cashier') {
    const sales = summaryData?.todaySales || 0;
    const todayOrders = summaryData?.todayOrders || 0;
    const completedOrders = summaryData?.completedOrders || 0;
    const pendingOrders = summaryData?.pendingOrders || 0;

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Sales */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-5 rounded-2xl text-white shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">Today's Sales</span>
            <div className="p-2 bg-white/10 backdrop-blur-md rounded-xl text-white">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold tracking-tight">{formatCurrency(sales)}</span>
            <p className="text-xs text-emerald-100 font-medium mt-1">Total revenue collected today</p>
          </div>
        </div>

        {/* Today's Orders */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's Orders</span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{todayOrders}</span>
            <p className="text-xs text-slate-500 font-medium mt-1">Orders processed today</p>
          </div>
        </div>

        {/* Completed Orders */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Completed Orders</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{completedOrders}</span>
            <p className="text-xs text-slate-500 font-medium mt-1">Paid and fulfilled</p>
          </div>
        </div>

        {/* Pending Orders */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Pending Orders</span>
            <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-extrabold text-slate-900">{pendingOrders}</span>
            <p className="text-xs text-amber-600 font-medium mt-1">Awaiting checkout / payment</p>
          </div>
        </div>
      </div>
    );
  }

  /* ── Admin & Manager View ────────────────────────────────────────────── */
  const sales = summaryData?.todaySales || 0;
  const todayOrders = summaryData?.todayOrders || 0;
  const customers = summaryData?.customers || 0;
  const aov = summaryData?.averageOrderValue || 0;

  const salesGrowth = summaryData?.salesGrowth ?? 0;
  const ordersGrowth = summaryData?.ordersGrowth ?? 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Sales Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Sales</span>
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2">
          <span className="text-3xl font-extrabold text-slate-900 tracking-tight">{formatCurrency(sales)}</span>
          <div className="flex items-center gap-1.5 mt-1.5">
            {salesGrowth >= 0 ? (
              <span className="inline-flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3 mr-1" />+{salesGrowth}%
              </span>
            ) : (
              <span className="inline-flex items-center text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                <TrendingDown className="w-3 h-3 mr-1" />
                {salesGrowth}%
              </span>
            )}
            <span className="text-[11px] text-slate-400 font-medium">vs prev period</span>
          </div>
        </div>
      </div>

      {/* Orders Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Orders</span>
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2">
          <span className="text-3xl font-extrabold text-slate-900">{todayOrders}</span>
          <div className="flex items-center gap-1.5 mt-1.5">
            {ordersGrowth >= 0 ? (
              <span className="inline-flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3 mr-1" />+{ordersGrowth}%
              </span>
            ) : (
              <span className="inline-flex items-center text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                <TrendingDown className="w-3 h-3 mr-1" />
                {ordersGrowth}%
              </span>
            )}
            <span className="text-[11px] text-slate-400 font-medium">vs prev period</span>
          </div>
        </div>
      </div>

      {/* Customers Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Customers</span>
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2">
          <span className="text-3xl font-extrabold text-slate-900">{customers}</span>
          <p className="text-xs text-slate-500 font-medium mt-1.5">Unique customers served</p>
        </div>
      </div>

      {/* Average Order Value Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Avg Order Value</span>
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2">
          <span className="text-3xl font-extrabold text-slate-900">{formatCurrency(aov)}</span>
          <p className="text-xs text-slate-500 font-medium mt-1.5">Revenue per completed order</p>
        </div>
      </div>
    </div>
  );
};
