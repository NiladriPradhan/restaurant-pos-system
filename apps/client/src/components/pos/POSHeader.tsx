import React, { useState, useEffect } from 'react';
import { Utensils, Clock, User, ShoppingBag, Receipt } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface POSHeaderProps {
  totalItems: number;
  grandTotal: number;
  nextInvoiceNo?: string;
}

export const POSHeader: React.FC<POSHeaderProps> = ({
  totalItems,
  grandTotal,
  nextInvoiceNo = 'INV-AUTO-GENERATED',
}) => {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }) +
          ' ' +
          now.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          })
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
      {/* Brand & Cashier */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-blue-600 rounded-xl text-white shadow-xs">
          <Utensils className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-white">Gourmet Restaurant POS</h1>
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-md">
              Terminal #1
            </span>
          </div>
          <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span>Cashier: <strong className="text-slate-200">{user?.fullName || user?.email || 'Staff'}</strong></span>
            <span className="text-slate-600">•</span>
            <span className="capitalize text-blue-400 font-semibold">{user?.role}</span>
          </p>
        </div>
      </div>

      {/* Clock & Cart Metrics */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        {/* Live Clock */}
        <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/60">
          <Clock className="w-4 h-4 text-blue-400" />
          <span className="font-mono font-medium text-slate-300">{currentTime}</span>
        </div>

        {/* Invoice Preview */}
        <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/60">
          <Receipt className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-400">Next Invoice:</span>
          <span className="font-mono font-bold text-emerald-300">{nextInvoiceNo}</span>
        </div>

        {/* Running Cart Total Pill */}
        <div className="flex items-center gap-2 bg-blue-600 px-3.5 py-1.5 rounded-xl font-semibold shadow-xs">
          <ShoppingBag className="w-4 h-4 text-blue-100" />
          <span>{totalItems} Items</span>
          <span className="text-blue-200">|</span>
          <span className="text-base font-bold text-white">₹{grandTotal.toLocaleString('en-IN')}</span>
        </div>
      </div>
    </div>
  );
};
