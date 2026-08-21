import React from 'react';
import type { SalesReportTrendPoint, PaymentReportItem, CategorySalesReportItem } from '@restaurant-pos/types';

// ─── 1. Sales Trend Line/Area Chart ──────────────────────────────────────────

export const SalesTrendChart: React.FC<{ data: SalesReportTrendPoint[] }> = ({ data }) => {
  if (!data || data.length === 0) return null;

  const maxSales = Math.max(...data.map((d) => d.sales), 100);
  const height = 180;
  const width = 600;
  const padding = 20;

  const points = data.map((d, i) => {
    const x = padding + (i / Math.max(data.length - 1, 1)) * (width - 2 * padding);
    const y = height - padding - (d.sales / maxSales) * (height - 2 * padding);
    return `${x},${y}`;
  });

  const pathD = `M ${points.join(' L ')}`;
  const areaD = `${pathD} L ${width - padding},${height - padding} L ${padding},${height - padding} Z`;

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Revenue Trend Over Time</h4>
        <span className="text-xs text-slate-400 font-mono">Max: ₹{maxSales.toLocaleString('en-IN')}</span>
      </div>

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          <defs>
            <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#e2e8f0" strokeDasharray="3,3" />
          <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#e2e8f0" strokeDasharray="3,3" />

          {/* Area fill */}
          <path d={areaD} fill="url(#salesGrad)" />

          {/* Trend line */}
          <path d={pathD} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Dots */}
          {data.map((d, i) => {
            const x = padding + (i / Math.max(data.length - 1, 1)) * (width - 2 * padding);
            const y = height - padding - (d.sales / maxSales) * (height - 2 * padding);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="3.5"
                className="fill-white stroke-blue-600 stroke-[2] hover:r-5 transition-all cursor-pointer"
              >
                <title>{`${d.label}: ₹${d.sales.toLocaleString('en-IN')} (${d.orders} orders)`}</title>
              </circle>
            );
          })}
        </svg>

        {/* X Labels */}
        <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-2 px-2">
          {data.slice(0, 8).map((d, idx) => (
            <span key={idx}>{d.label}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── 2. Payment Distribution Bar Chart ────────────────────────────────────────

export const PaymentDistributionChart: React.FC<{ methods: PaymentReportItem[] }> = ({ methods }) => {
  if (!methods || methods.length === 0) return null;

  const colorMap: Record<string, string> = {
    cash: 'bg-emerald-500',
    upi: 'bg-blue-500',
    card: 'bg-purple-500',
    split: 'bg-amber-500',
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Payment Method Share</h4>

      {/* Progress Bar */}
      <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
        {methods.map((m) =>
          m.percentage > 0 ? (
            <div
              key={m.method}
              style={{ width: `${m.percentage}%` }}
              className={`${colorMap[m.method] || 'bg-slate-400'} h-full transition-all duration-300`}
              title={`${m.label}: ${m.percentage}% (₹${m.totalAmount})`}
            />
          ) : null
        )}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        {methods.map((m) => (
          <div key={m.method} className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${colorMap[m.method] || 'bg-slate-400'}`} />
              <span className="font-bold text-slate-800">{m.label}</span>
            </div>
            <div className="text-right">
              <p className="font-extrabold text-slate-900">₹{m.totalAmount.toLocaleString('en-IN')}</p>
              <p className="text-[10px] text-slate-500 font-semibold">{m.percentage}% ({m.transactionCount} txns)</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── 3. Category Comparison Bar Chart ────────────────────────────────────────

export const CategoryComparisonChart: React.FC<{ categories: CategorySalesReportItem[] }> = ({ categories }) => {
  if (!categories || categories.length === 0) return null;

  const maxRevenue = Math.max(...categories.map((c) => c.revenue), 1);

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Category Revenue Comparison</h4>

      <div className="space-y-2.5 pt-1">
        {categories.slice(0, 6).map((cat) => {
          const barWidth = Math.max(5, (cat.revenue / maxRevenue) * 100);
          return (
            <div key={cat.id} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>{cat.name}</span>
                <span className="font-bold text-slate-900">₹{cat.revenue.toLocaleString('en-IN')} ({cat.percentageOfSales}%)</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  style={{ width: `${barWidth}%` }}
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-300"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
