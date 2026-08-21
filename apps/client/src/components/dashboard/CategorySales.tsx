import React from 'react';
import { Layers, FolderTree } from 'lucide-react';
import type { CategorySalesData } from '@restaurant-pos/types';

interface CategorySalesProps {
  categories: CategorySalesData[];
  isLoading: boolean;
}

export const CategorySales: React.FC<CategorySalesProps> = ({ categories, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 animate-pulse">
        <div className="h-4 w-36 bg-slate-200 rounded-md" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 bg-slate-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 text-center">
        <h2 className="text-base font-bold text-slate-900 flex items-center justify-center gap-2">
          <Layers className="w-4 h-4 text-purple-600" />
          Category Performance
        </h2>
        <div className="py-8">
          <FolderTree className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">No category sales recorded for this period.</p>
        </div>
      </div>
    );
  }

  const categoryColors = [
    'from-purple-500 to-indigo-600',
    'from-blue-500 to-cyan-500',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-500',
    'from-rose-500 to-pink-600',
  ];

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-4 h-4 text-purple-600" />
          Category Performance
        </h2>
        <span className="text-xs text-slate-400 font-medium">{categories.length} Active Categories</span>
      </div>

      <div className="space-y-3">
        {categories.map((cat, idx) => {
          const colorClass = categoryColors[idx % categoryColors.length];

          return (
            <div
              key={cat.id || idx}
              className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/40 hover:bg-white transition-all space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-3 h-3 rounded-full bg-gradient-to-r ${colorClass} shrink-0`}
                  />
                  <span className="text-sm font-bold text-slate-800 truncate">{cat.name}</span>
                  <span className="text-xs text-slate-400 font-medium shrink-0">
                    ({cat.itemCount} items)
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                    {cat.percentage}% share
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">
                    ₹{cat.revenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full bg-slate-200/60 rounded-full overflow-hidden">
                <div
                  style={{ width: `${Math.max(4, cat.percentage)}%` }}
                  className={`h-full bg-gradient-to-r ${colorClass} rounded-full transition-all duration-300`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
