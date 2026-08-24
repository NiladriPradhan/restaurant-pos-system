import React, { useState, useEffect } from 'react';
import { Calendar, Search, RefreshCw, Download, AlertCircle, Filter } from 'lucide-react';
import type { ReportPeriod, ReportQueryParams } from '@restaurant-pos/types';

interface ReportFiltersProps {
  params: ReportQueryParams;
  onParamsChange: (newParams: Partial<ReportQueryParams>) => void;
  onRefresh: () => void;
  onExport: () => void;
  isFetching?: boolean;
  isExporting?: boolean;
  showSearch?: boolean;
  showCategoryFilter?: boolean;
  showStatusFilter?: boolean;
  showPaymentMethodFilter?: boolean;
  categoriesList?: Array<{ id: string; name: string }>;
}

export const ReportFilters: React.FC<ReportFiltersProps> = ({
  params,
  onParamsChange,
  onRefresh,
  onExport,
  isFetching = false,
  isExporting = false,
  showSearch = false,
  showCategoryFilter = false,
  showStatusFilter = false,
  showPaymentMethodFilter = false,
  categoriesList = [],
}) => {
  const currentPeriod = params.period || 'today';
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customStart, setCustomStart] = useState(params.startDate || new Date().toISOString().split('T')[0]);
  const [customEnd, setCustomEnd] = useState(params.endDate || new Date().toISOString().split('T')[0]);
  const [dateError, setDateError] = useState<string | null>(null);

  useEffect(() => {
    if (customStart && customEnd) {
      if (new Date(customEnd) < new Date(customStart)) {
        setDateError('End date must be on or after start date.');
      } else {
        setDateError(null);
      }
    }
  }, [customStart, customEnd]);

  const handlePeriodClick = (p: ReportPeriod) => {
    if (p === 'custom') {
      setShowCustomModal(true);
    } else {
      onParamsChange({ period: p, startDate: undefined, endDate: undefined, page: 1 });
    }
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (dateError) return;
    onParamsChange({
      period: 'custom',
      startDate: customStart,
      endDate: customEnd,
      page: 1,
    });
    setShowCustomModal(false);
  };

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3 mb-6">
      {/* Top Bar: Date Filter Pills & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Preset Period Buttons */}
        <div className="inline-flex max-w-full overflow-x-auto scrollbar-none whitespace-nowrap bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1 text-xs">
          {(['today', 'yesterday', '7days', '30days', 'thisMonth', 'lastMonth'] as ReportPeriod[]).map((p) => {
            const labels: Record<string, string> = {
              today: 'Today',
              yesterday: 'Yesterday',
              '7days': '7 Days',
              '30days': '30 Days',
              thisMonth: 'This Month',
              lastMonth: 'Last Month',
            };
            const isActive = currentPeriod === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => handlePeriodClick(p)}
                className={`px-3 py-1.5 font-semibold rounded-lg transition-all ${
                  isActive
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {labels[p]}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handlePeriodClick('custom')}
            className={`px-3 py-1.5 font-semibold rounded-lg transition-all flex items-center gap-1 ${
              currentPeriod === 'custom'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Custom Range</span>
          </button>
        </div>

        {/* Action Buttons: Refresh & Export */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={onExport}
            disabled={isExporting}
            className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {/* Secondary Filters Bar */}
      {(showSearch || showCategoryFilter || showStatusFilter || showPaymentMethodFilter) && (
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          {/* Search Box */}
          {showSearch && (
            <div className="relative min-w-[200px] flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search orders / items..."
                value={params.search || ''}
                onChange={(e) => onParamsChange({ search: e.target.value, page: 1 })}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-800"
              />
            </div>
          )}

          {/* Category Dropdown */}
          {showCategoryFilter && categoriesList.length > 0 && (
            <div className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200">
              <Filter className="w-3 h-3 text-slate-400" />
              <select
                value={params.category || ''}
                onChange={(e) => onParamsChange({ category: e.target.value || undefined, page: 1 })}
                className="bg-transparent border-none text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="">All Categories</option>
                {categoriesList.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Order Status Dropdown */}
          {showStatusFilter && (
            <div className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200">
              <select
                value={params.status || ''}
                onChange={(e) => onParamsChange({ status: e.target.value || undefined, page: 1 })}
                className="bg-transparent border-none text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="preparing">Preparing</option>
                <option value="ready">Ready</option>
                <option value="served">Served</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          )}

          {/* Payment Method Dropdown */}
          {showPaymentMethodFilter && (
            <div className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200">
              <select
                value={params.paymentMethod || ''}
                onChange={(e) => onParamsChange({ paymentMethod: e.target.value || undefined, page: 1 })}
                className="bg-transparent border-none text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="">All Payment Methods</option>
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="card">Credit / Debit Card</option>
                <option value="split">Split</option>
              </select>
            </div>
          )}

          {/* Clear Filters reset button */}
          {(params.search || params.category || params.status || params.paymentMethod) && (
            <button
              type="button"
              onClick={() =>
                onParamsChange({
                  search: undefined,
                  category: undefined,
                  status: undefined,
                  paymentMethod: undefined,
                  page: 1,
                })
              }
              className="text-xs font-bold text-red-600 hover:text-red-700 underline"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Custom Date Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-md space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                Select Custom Report Period
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleApplyCustom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              {dateError && (
                <div className="flex items-center gap-1.5 p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{dateError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!!dateError}
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-xs"
                >
                  Apply Date Range
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
