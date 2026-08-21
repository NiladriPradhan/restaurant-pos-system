import React from 'react';
import { PieChart, Clock, ChefHat, CheckCircle2, XCircle, AlertCircle, UtensilsCrossed } from 'lucide-react';
import type { OrderStatistics as OrderStatsType } from '@restaurant-pos/types';

interface OrderStatisticsProps {
  stats?: OrderStatsType;
  isLoading: boolean;
}

export const OrderStatistics: React.FC<OrderStatisticsProps> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 animate-pulse">
        <div className="h-4 w-32 bg-slate-200 rounded-md" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const total = stats?.total || 0;
  const pending = stats?.pending || 0;
  const preparing = stats?.preparing || 0;
  const ready = stats?.ready || 0;
  const served = stats?.served || 0;
  const completed = stats?.completed || 0;
  const cancelled = stats?.cancelled || 0;

  const calculatePct = (count: number) => (total > 0 ? ((count / total) * 100).toFixed(1) : '0');

  const statusItems = [
    {
      label: 'Pending',
      count: pending,
      pct: calculatePct(pending),
      color: 'bg-amber-500',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-700',
      borderColor: 'border-amber-200',
      icon: <Clock className="w-4 h-4 text-amber-600" />,
    },
    {
      label: 'Preparing',
      count: preparing,
      pct: calculatePct(preparing),
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      icon: <ChefHat className="w-4 h-4 text-blue-600" />,
    },
    {
      label: 'Ready',
      count: ready,
      pct: calculatePct(ready),
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      borderColor: 'border-purple-200',
      icon: <AlertCircle className="w-4 h-4 text-purple-600" />,
    },
    {
      label: 'Served',
      count: served,
      pct: calculatePct(served),
      color: 'bg-teal-500',
      bgColor: 'bg-teal-50',
      textColor: 'text-teal-700',
      borderColor: 'border-teal-200',
      icon: <UtensilsCrossed className="w-4 h-4 text-teal-600" />,
    },
    {
      label: 'Completed',
      count: completed,
      pct: calculatePct(completed),
      color: 'bg-emerald-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200',
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
    },
    {
      label: 'Cancelled',
      count: cancelled,
      pct: calculatePct(cancelled),
      color: 'bg-rose-500',
      bgColor: 'bg-rose-50',
      textColor: 'text-rose-700',
      borderColor: 'border-rose-200',
      icon: <XCircle className="w-4 h-4 text-rose-600" />,
    },
  ];

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <PieChart className="w-4 h-4 text-indigo-600" />
          Order Status Distribution
        </h2>
        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
          Total: <strong className="text-slate-800 font-bold">{total}</strong> orders
        </span>
      </div>

      {/* Stacked Progress Bar */}
      {total > 0 && (
        <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden flex gap-0.5 p-0.5 border border-slate-200">
          {statusItems.map(
            (item) =>
              item.count > 0 && (
                <div
                  key={item.label}
                  style={{ width: `${item.pct}%` }}
                  className={`${item.color} h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full`}
                  title={`${item.label}: ${item.count} (${item.pct}%)`}
                />
              )
          )}
        </div>
      )}

      {/* Grid of status cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
        {statusItems.map((item) => (
          <div
            key={item.label}
            className={`p-3 rounded-xl border ${item.borderColor} ${item.bgColor} flex flex-col justify-between space-y-1 transition-transform hover:-translate-y-0.5`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {item.label}
              </span>
              {item.icon}
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className={`text-xl font-extrabold ${item.textColor}`}>{item.count}</span>
              <span className="text-[11px] font-semibold text-slate-500">{item.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
