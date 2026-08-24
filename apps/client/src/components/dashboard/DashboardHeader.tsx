import React, { useState } from 'react';
import { Calendar, RefreshCw, Filter, Sparkles } from 'lucide-react';
import type { DashboardPeriod } from '@restaurant-pos/types';

interface DashboardHeaderProps {
  userName: string;
  userRole: string;
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
  startDate: string;
  endDate: string;
  onCustomDateChange: (start: string, end: string) => void;
  onRefresh: () => void;
  isFetching: boolean;
  lastUpdated: Date | null;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  userName,
  userRole,
  period,
  onPeriodChange,
  startDate,
  endDate,
  onCustomDateChange,
  onRefresh,
  isFetching,
  lastUpdated,
}) => {
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [tempStart, setTempStart] = useState(startDate || new Date().toISOString().split('T')[0]);
  const [tempEnd, setTempEnd] = useState(endDate || new Date().toISOString().split('T')[0]);

  const handleApplyCustomDate = (e: React.FormEvent) => {
    e.preventDefault();
    onCustomDateChange(tempStart || '', tempEnd || '');
    onPeriodChange('custom');
    setShowCustomModal(false);
  };

  const roleTitleMap: Record<string, string> = {
    admin: 'Executive Dashboard & Analytics',
    manager: 'Operational & Sales Dashboard',
    cashier: 'Cashier Terminal Dashboard',
    kitchen: 'Kitchen Display & Order Overview',
    waiter: 'Floor & Service Dashboard',
  };

  const roleColorMap: Record<string, string> = {
    admin: 'bg-purple-100 text-purple-800 border-purple-200',
    manager: 'bg-blue-100 text-blue-800 border-blue-200',
    cashier: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    kitchen: 'bg-amber-100 text-amber-800 border-amber-200',
    waiter: 'bg-pink-100 text-pink-800 border-pink-200',
  };

  return (
    <div className="flex flex-col space-y-4 md:space-y-0 md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200">
      {/* Title & Greeting */}
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {roleTitleMap[userRole.toLowerCase()] || 'Restaurant Dashboard'}
          </h1>
          <span
            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border capitalize ${
              roleColorMap[userRole.toLowerCase()] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {userRole}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 inline" />
          Welcome back, <span className="font-semibold text-slate-700">{userName}</span>
          {lastUpdated && (
            <span className="text-slate-400 font-mono ml-2">
              · Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          )}
        </p>
      </div>

      {/* Date Filters & Controls */}
      <div className="flex flex-wrap items-center gap-2.5 max-w-full">
        {/* Period Selector Pills */}
        <div className="inline-flex max-w-full overflow-x-auto scrollbar-none whitespace-nowrap bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
          <button
            type="button"
            onClick={() => onPeriodChange('today')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              period === 'today'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => onPeriodChange('yesterday')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              period === 'yesterday'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Yesterday
          </button>
          <button
            type="button"
            onClick={() => onPeriodChange('7days')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              period === '7days'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            onClick={() => onPeriodChange('30days')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              period === '30days'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Last 30 Days
          </button>
          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 ${
              period === 'custom'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Custom
          </button>
        </div>

        {/* Refresh Button */}
        <button
          type="button"
          onClick={onRefresh}
          disabled={isFetching}
          title="Refresh Dashboard Data"
          className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Custom Date Range Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-md space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Filter className="w-4 h-4 text-blue-600" />
                Select Custom Date Range
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleApplyCustomDate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={tempStart}
                  onChange={(e) => setTempStart(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={tempEnd}
                  onChange={(e) => setTempEnd(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
                >
                  Apply Range
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
