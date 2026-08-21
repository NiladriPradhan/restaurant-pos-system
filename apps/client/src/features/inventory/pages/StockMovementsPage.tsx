import React, { useState, useMemo } from 'react';
import { Plus, RefreshCw, ArrowUpRight, ArrowDownRight, Search } from 'lucide-react';
import { useStockMovements, useAdjustStock, useInventoryItems } from '../hooks/useInventory';
import type { StockMovement, InventoryItem } from '@restaurant-pos/types';

export const StockMovementsPage: React.FC = () => {
  const [page] = useState(1);

  const { data, isLoading, refetch, isFetching } = useStockMovements({ page, limit: 15 });
  const movements: StockMovement[] = data?.data?.items || [];

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [itemSearch, setItemSearch] = useState('');
  const [adjustment, setAdjustment] = useState({ inventoryItem: '', quantity: 0, adjustmentType: 'correction', notes: '' });
  const adjustMutation = useAdjustStock();

  // Fetch all inventory items for the dropdown
  const { data: itemsData } = useInventoryItems({ limit: 200 });
  const allItems: InventoryItem[] = itemsData?.data?.items || [];

  // Filter items by search term
  const filteredItems = useMemo(() => {
    if (!itemSearch.trim()) return allItems;
    const q = itemSearch.toLowerCase();
    return allItems.filter(
      (it) => it.name.toLowerCase().includes(q) || it.sku.toLowerCase().includes(q)
    );
  }, [allItems, itemSearch]);

  const selectedItem = allItems.find((it) => it._id === adjustment.inventoryItem);

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    adjustMutation.mutate({
      inventoryItem: adjustment.inventoryItem,
      quantity: adjustment.quantity,
      adjustmentType: adjustment.adjustmentType as any,
      reason: adjustment.adjustmentType, // Just passing adjustment type as the textual reason to satisfy the API
      notes: adjustment.notes
    }, {
      onSuccess: () => {
        setIsAddModalOpen(false);
        setItemSearch('');
        setAdjustment({ inventoryItem: '', quantity: 0, adjustmentType: 'correction', notes: '' });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Stock Movements</h2>
          <p className="text-sm text-slate-500">History of all inventory additions and deductions</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => refetch()} disabled={isFetching} className="btn-secondary flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium">
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="btn-primary flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" /> Adjust Stock
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading movements...</div>
        ) : movements.length === 0 ? (
           <div className="p-12 text-center text-slate-500">No stock movements found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b text-xs font-bold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Movement Type</th>
                  <th className="px-4 py-3 text-right">Quantity</th>
                  <th className="px-4 py-3 text-right">Stock After</th>
                  <th className="px-4 py-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {movements.map((m) => {
                  const isPositive = m.quantity >= 0;
                  return (
                    <tr key={m._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {new Date(m.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {typeof m.inventoryItem === 'object' && m.inventoryItem ? m.inventoryItem.name : 'Unknown Item'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="capitalize text-xs font-medium px-2 py-0.5 bg-slate-100 rounded-lg text-slate-700">
                          {m.movementType.replace('_', ' ')}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-right font-bold ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                        <span className="flex items-center justify-end gap-1">
                          {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {Math.abs(m.quantity)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-700">{m.newStock}</td>
                      <td className="px-4 py-3 font-mono text-xs text-blue-600">{m.referenceNumber || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Adjust Stock Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold mb-4">Adjust Stock</h3>
            <form onSubmit={handleAdjust} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Select Item</label>
                {/* Search filter */}
                <div className="relative mb-2">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search by name or SKU…"
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
                  />
                </div>
                {/* Scrollable select */}
                <select
                  required
                  size={5}
                  value={adjustment.inventoryItem}
                  onChange={(e) => setAdjustment({ ...adjustment, inventoryItem: e.target.value })}
                  className="w-full border rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none overflow-auto"
                  style={{ minHeight: '120px' }}
                >
                  <option value="" disabled>— pick an item —</option>
                  {filteredItems.map((it) => (
                    <option key={it._id} value={it._id}>
                      {it.name} ({it.sku}) — Stock: {it.currentStock} {it.unit}
                    </option>
                  ))}
                  {filteredItems.length === 0 && (
                    <option disabled>No items match your search</option>
                  )}
                </select>
                {/* Confirmation chip for selected item */}
                {selectedItem && (
                  <p className="mt-1.5 text-xs text-emerald-700 bg-emerald-50 rounded-md px-2 py-1">
                    ✓ <strong>{selectedItem.name}</strong> · Current stock: {selectedItem.currentStock} {selectedItem.unit}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {adjustment.adjustmentType === 'correction' ? 'New Stock Value' : 'Quantity'}
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="any"
                    className="w-full border rounded-lg p-2"
                    value={adjustment.quantity || ''}
                    onChange={e => setAdjustment({ ...adjustment, quantity: Number(e.target.value) })}
                    placeholder={adjustment.adjustmentType === 'correction' ? 'Set final stock to…' : 'e.g. 10'}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {adjustment.adjustmentType === 'correction'
                      ? 'Sets stock to this exact number.'
                      : adjustment.adjustmentType === 'increase'
                      ? 'Amount to add to current stock.'
                      : 'Amount to deduct (floors at 0).'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Reason</label>
                  <select className="w-full border rounded-lg p-2 bg-white" value={adjustment.adjustmentType} onChange={e => setAdjustment({ ...adjustment, adjustmentType: e.target.value })}>
                    <option value="correction">Manual Correction</option>
                    <option value="wastage">Wastage</option>
                    <option value="damaged">Damage</option>
                    <option value="expired">Expired</option>
                    <option value="increase">Increase</option>
                    <option value="decrease">Decrease</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <input type="text" className="w-full border rounded-lg p-2" value={adjustment.notes} onChange={e => setAdjustment({...adjustment, notes: e.target.value})} />
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => { setIsAddModalOpen(false); setItemSearch(''); setAdjustment({ inventoryItem: '', quantity: 0, adjustmentType: 'correction', notes: '' }); }} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" disabled={adjustMutation.isPending} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                  {adjustMutation.isPending ? 'Adjusting...' : 'Adjust Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
