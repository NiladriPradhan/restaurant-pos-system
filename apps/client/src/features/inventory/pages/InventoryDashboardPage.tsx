import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Boxes,
  AlertTriangle,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Activity,
  RefreshCw,
  ArrowRight,
  Package,
  Clock,
} from 'lucide-react';
import { useInventoryDashboard } from '../hooks/useInventory';
import type { Purchase, StockMovement } from '@restaurant-pos/types';

const MOVEMENT_TYPE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  purchase: { label: 'Purchase', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  sale: { label: 'Sale', color: 'text-blue-700', bg: 'bg-blue-100' },
  adjustment: { label: 'Adjustment', color: 'text-amber-700', bg: 'bg-amber-100' },
  wastage: { label: 'Wastage', color: 'text-red-700', bg: 'bg-red-100' },
  damage: { label: 'Damage', color: 'text-red-700', bg: 'bg-red-100' },
  return: { label: 'Return', color: 'text-purple-700', bg: 'bg-purple-100' },
  opening_stock: { label: 'Opening', color: 'text-slate-700', bg: 'bg-slate-100' },
  expired: { label: 'Expired', color: 'text-orange-700', bg: 'bg-orange-100' },
};

const PURCHASE_STATUS_CONFIG = {
  draft: { label: 'Draft', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  completed: { label: 'Completed', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  cancelled: { label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

export const InventoryDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch, isFetching } = useInventoryDashboard();

  const dashboard = data?.data;

  const kpiCards = [
    {
      title: 'Total Items',
      value: dashboard?.totalItems ?? 0,
      icon: <Boxes className="w-6 h-6" />,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      link: '/inventory/items',
    },
    {
      title: 'Low Stock',
      value: dashboard?.lowStockItems ?? 0,
      icon: <AlertTriangle className="w-6 h-6" />,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      link: '/inventory/low-stock',
      highlight: (dashboard?.lowStockItems ?? 0) > 0,
    },
    {
      title: 'Out of Stock',
      value: dashboard?.outOfStockItems ?? 0,
      icon: <TrendingDown className="w-6 h-6" />,
      color: 'text-red-600',
      bg: 'bg-red-50',
      link: '/inventory/items?outOfStock=true',
      highlight: (dashboard?.outOfStockItems ?? 0) > 0,
    },
    {
      title: 'Inventory Value',
      value: `₹${(dashboard?.totalInventoryValue ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      icon: <DollarSign className="w-6 h-6" />,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
  ];

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle className="w-12 h-12 text-amber-500" />
        <p className="text-slate-600 font-medium">Failed to load inventory dashboard.</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Inventory Overview</h2>
          <p className="text-sm text-slate-500 mt-0.5">Real-time stock status and recent activity</p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.title}
            onClick={() => card.link && navigate(card.link)}
            className={`bg-white p-5 rounded-2xl border shadow-xs flex items-center gap-4 transition-all ${
              card.link ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''
            } ${card.highlight ? 'border-amber-200 ring-1 ring-amber-200' : 'border-slate-200'}`}
          >
            <div className={`p-3 ${card.bg} ${card.color} rounded-xl shrink-0`}>{card.icon}</div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">{card.title}</p>
              {isLoading ? (
                <div className="h-7 w-20 bg-slate-200 rounded animate-pulse mt-1" />
              ) : (
                <p className={`text-2xl font-bold ${card.highlight ? 'text-amber-600' : 'text-slate-900'}`}>
                  {card.value}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Purchases */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-blue-600" />
              <h3 className="font-semibold text-slate-800 text-sm">Recent Purchases</h3>
            </div>
            <button
              onClick={() => navigate('/inventory/purchases')}
              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-semibold"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="p-4 space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : !dashboard?.recentPurchases?.length ? (
            <div className="py-10 text-center">
              <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-400">No purchases yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {(dashboard.recentPurchases as Purchase[]).slice(0, 5).map((p) => {
                const statusCfg = PURCHASE_STATUS_CONFIG[p.status] || PURCHASE_STATUS_CONFIG.draft;
                const supplier = typeof p.supplier === 'object' && p.supplier ? p.supplier : null;
                return (
                  <div key={p._id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50/60 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 font-mono">{p.purchaseNumber}</p>
                      <p className="text-xs text-slate-500 truncate">{supplier?.name || 'N/A Supplier'}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-xs font-bold text-slate-900`}>
                        ₹{p.totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${statusCfg.bg} ${statusCfg.color}`}>
                        {statusCfg.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Stock Movements */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-600" />
              <h3 className="font-semibold text-slate-800 text-sm">Recent Stock Movements</h3>
            </div>
            <button
              onClick={() => navigate('/inventory/movements')}
              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-semibold"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="p-4 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : !dashboard?.recentMovements?.length ? (
            <div className="py-10 text-center">
              <Activity className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-400">No movements recorded yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {(dashboard.recentMovements as StockMovement[]).slice(0, 8).map((m) => {
                const cfg = MOVEMENT_TYPE_CONFIG[m.movementType] || { label: m.movementType, color: 'text-slate-700', bg: 'bg-slate-100' };
                const item = typeof m.inventoryItem === 'object' && m.inventoryItem ? m.inventoryItem : null;
                const isNegative = m.quantity < 0;
                return (
                  <div key={m._id} className="flex items-center justify-between px-5 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${cfg.bg} ${cfg.color} shrink-0`}>
                        {cfg.label}
                      </span>
                      <p className="text-sm font-medium text-slate-700 truncate">{item?.name || 'Unknown Item'}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-3">
                      <span className={`text-sm font-bold ${isNegative ? 'text-red-600' : 'text-emerald-600'}`}>
                        {isNegative ? '' : '+'}
                        {m.quantity} {item?.unit || ''}
                      </span>
                      <Clock className="w-3 h-3 text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
        <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Add Item', icon: <Boxes className="w-5 h-5" />, path: '/inventory/items', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
            { label: 'New Purchase', icon: <ShoppingCart className="w-5 h-5" />, path: '/inventory/purchases', color: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' },
            { label: 'Low Stock', icon: <AlertTriangle className="w-5 h-5" />, path: '/inventory/low-stock', color: 'bg-amber-50 text-amber-700 hover:bg-amber-100' },
            { label: 'Recipes', icon: <Package className="w-5 h-5" />, path: '/inventory/recipes', color: 'bg-purple-50 text-purple-700 hover:bg-purple-100' },
            { label: 'Movements', icon: <Activity className="w-5 h-5" />, path: '/inventory/movements', color: 'bg-slate-50 text-slate-700 hover:bg-slate-100' },
          ].map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl font-medium text-sm transition-all ${action.color}`}
            >
              {action.icon}
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
