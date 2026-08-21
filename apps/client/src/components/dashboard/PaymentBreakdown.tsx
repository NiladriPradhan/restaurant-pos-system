import React from 'react';
import { CreditCard, Banknote, QrCode, Split } from 'lucide-react';
import type { PaymentBreakdownItem } from '@restaurant-pos/types';

interface PaymentBreakdownProps {
  payments: PaymentBreakdownItem[];
  isLoading: boolean;
}

export const PaymentBreakdown: React.FC<PaymentBreakdownProps> = ({ payments, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 animate-pulse">
        <div className="h-4 w-36 bg-slate-200 rounded-md" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const getMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case 'cash':
        return <Banknote className="w-5 h-5 text-emerald-600" />;
      case 'upi':
        return <QrCode className="w-5 h-5 text-blue-600" />;
      case 'card':
        return <CreditCard className="w-5 h-5 text-purple-600" />;
      case 'split':
        return <Split className="w-5 h-5 text-amber-600" />;
      default:
        return <CreditCard className="w-5 h-5 text-slate-600" />;
    }
  };

  const getMethodBadgeColor = (method: string) => {
    switch (method.toLowerCase()) {
      case 'cash':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'upi':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'card':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'split':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const totalRevenue = payments.reduce((acc, curr) => acc + curr.totalAmount, 0);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-emerald-600" />
          Payment Method Breakdown
        </h2>
        <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
          Collected: <strong className="text-slate-800 font-bold">₹{totalRevenue.toLocaleString('en-IN')}</strong>
        </span>
      </div>

      {payments.length === 0 ? (
        <div className="py-8 text-center text-slate-500 text-xs font-medium">
          No payment transactions recorded for this period.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {payments.map((item) => (
            <div
              key={item.method}
              className={`p-4 rounded-xl border ${getMethodBadgeColor(
                item.method
              )} flex flex-col justify-between space-y-2 transition-all hover:shadow-xs`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-white rounded-lg shadow-2xs">
                    {getMethodIcon(item.method)}
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    {item.label}
                  </span>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 shadow-2xs">
                  {item.percentage}%
                </span>
              </div>

              <div>
                <div className="text-xl font-extrabold text-slate-900 tracking-tight">
                  ₹{item.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">
                  {item.count} {item.count === 1 ? 'transaction' : 'transactions'}
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full bg-white/80 rounded-full overflow-hidden border border-slate-200/50">
                <div
                  style={{ width: `${Math.max(4, item.percentage)}%` }}
                  className="h-full bg-slate-800 rounded-full transition-all duration-300"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
