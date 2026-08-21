import React from 'react';
import { AlertTriangle, RefreshCw, ShoppingCart } from 'lucide-react';
import { useLowStockItems } from '../hooks/useInventory';
import type { LowStockItem } from '@restaurant-pos/types';

export const LowStockPage: React.FC = () => {
  const { data, isLoading, refetch, isFetching } = useLowStockItems();
  const items: LowStockItem[] = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="text-amber-500 w-6 h-6" /> Low Stock Alerts
          </h2>
          <p className="text-sm text-slate-500">Items that are at or below their minimum stock level</p>
        </div>
        <button onClick={() => refetch()} disabled={isFetching} className="btn-secondary flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium disabled:opacity-50">
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      <div className="bg-white rounded-2xl border shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading low stock items...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <AlertTriangle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800">No Low Stock Items</h3>
            <p className="text-sm text-slate-500">All inventory items are currently above their minimum levels.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-amber-50 border-b border-amber-100 text-xs font-bold text-amber-800 uppercase">
                <tr>
                  <th className="px-4 py-3">Item Name</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3 text-right">Current Stock</th>
                  <th className="px-4 py-3 text-right">Min. Stock</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 font-mono text-blue-600 font-semibold">{item.sku}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-bold text-red-600">{item.currentStock} {item.unit}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-600">{item.minimumStock} {item.unit}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {typeof item.supplier === 'object' && item.supplier ? item.supplier.name : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold ml-auto transition-colors">
                        <ShoppingCart className="w-3.5 h-3.5" /> Create Purchase
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
