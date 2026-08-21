import React from 'react';
import { ArrowUpDown, FileQuestion } from 'lucide-react';

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  sortKey?: string;
  cell?: (item: T) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
}

interface ReportTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSortChange?: (sortKey: string) => void;
  onClearFilters?: () => void;
  emptyMessage?: string;
}

export function ReportTable<T extends { _id?: string; id?: string }>({
  columns,
  data,
  isLoading = false,
  isError = false,
  errorMessage = 'An error occurred while fetching report data.',
  sortBy,
  sortOrder,
  onSortChange,
  onClearFilters,
  emptyMessage = 'No data available for the selected date range or filters.',
}: ReportTableProps<T>) {
  if (isError) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-8 rounded-2xl text-center space-y-2 my-4">
        <p className="font-bold text-sm">Failed to Load Report</p>
        <p className="text-xs text-red-600">{errorMessage}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              {columns.map((col, index) => {
                const alignClass =
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                    ? 'text-center'
                    : 'text-left';

                const isSortable = !!col.sortKey && !!onSortChange;
                const isSorted = sortBy === col.sortKey;

                return (
                  <th key={index} className={`px-4 py-3 ${alignClass}`}>
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(col.sortKey!)}
                        className="inline-flex items-center gap-1 hover:text-blue-600 focus:outline-none transition-colors"
                      >
                        <span>{col.header}</span>
                        <ArrowUpDown className={`w-3 h-3 ${isSorted ? 'text-blue-600 font-bold' : 'text-slate-400'}`} />
                        {isSorted && (
                          <span className="text-[10px] text-blue-600 font-bold">
                            {sortOrder === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </button>
                    ) : (
                      <span>{col.header}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 font-medium">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="px-4 py-3">
                      <div className="h-4 bg-slate-200 rounded-md w-3/4"></div>
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2 text-slate-400">
                    <FileQuestion className="w-10 h-10 text-slate-300 stroke-[1.5]" />
                    <p className="text-sm font-bold text-slate-600">{emptyMessage}</p>
                    {onClearFilters && (
                      <button
                        type="button"
                        onClick={onClearFilters}
                        className="mt-2 text-xs font-extrabold text-blue-600 hover:text-blue-700 underline"
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              data.map((item, rowIdx) => (
                <tr
                  key={item._id || item.id || rowIdx}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  {columns.map((col, colIdx) => {
                    const alignClass =
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left';

                    const content = col.cell
                      ? col.cell(item)
                      : col.accessorKey
                      ? (item[col.accessorKey] as any)
                      : null;

                    return (
                      <td key={colIdx} className={`px-4 py-3 ${alignClass}`}>
                        {content}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
