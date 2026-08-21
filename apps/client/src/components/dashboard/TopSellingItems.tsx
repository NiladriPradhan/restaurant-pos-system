import React from 'react';
import { Award, PackageCheck, Utensils } from 'lucide-react';
import type { TopSellingItem } from '@restaurant-pos/types';

interface TopSellingItemsProps {
  items: TopSellingItem[];
  isLoading: boolean;
  userRole: string;
}

export const TopSellingItems: React.FC<TopSellingItemsProps> = ({
  items,
  isLoading,
  userRole,
}) => {
  const isFinancialVisible = !['kitchen', 'waiter'].includes(userRole.toLowerCase());

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 animate-pulse">
        <div className="h-4 w-36 bg-slate-200 rounded-md" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-slate-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 text-center">
        <h2 className="text-base font-bold text-slate-900 flex items-center justify-center gap-2">
          <Award className="w-4 h-4 text-amber-500" />
          Top Selling Items
        </h2>
        <div className="py-8">
          <Utensils className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">No top-selling items for this period.</p>
        </div>
      </div>
    );
  }

  const maxQty = Math.max(...items.map((it) => it.quantitySold), 1);

  const getRankBadge = (rank: number) => {
    if (rank === 1) return 'bg-amber-100 text-amber-800 border-amber-300 font-bold';
    if (rank === 2) return 'bg-slate-200 text-slate-800 border-slate-300 font-bold';
    if (rank === 3) return 'bg-amber-700/10 text-amber-900 border-amber-700/20 font-bold';
    return 'bg-slate-100 text-slate-600 border-slate-200 font-semibold';
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-500" />
          Top Selling Items
        </h2>
        <span className="text-xs text-slate-400 font-medium">By Order Volume</span>
      </div>

      <div className="space-y-3">
        {items.map((item, index) => {
          const rank = index + 1;
          const pct = Math.min(100, Math.max(8, (item.quantitySold / maxQty) * 100));

          return (
            <div
              key={item.id || index}
              className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-white transition-all space-y-2"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg text-xs flex items-center justify-center border shrink-0 ${getRankBadge(
                      rank
                    )}`}
                  >
                    {rank}
                  </span>
                  <span className="text-sm font-bold text-slate-800 truncate">{item.name}</span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    <PackageCheck className="w-3 h-3" />
                    {item.quantitySold} sold
                  </span>
                  {isFinancialVisible && item.revenue > 0 && (
                    <span className="text-sm font-extrabold text-slate-900">
                      ₹{item.revenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full bg-slate-200/60 rounded-full overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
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
