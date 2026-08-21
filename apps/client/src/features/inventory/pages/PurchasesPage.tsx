import React, { useState, useMemo } from 'react';
import { Plus, Search, RefreshCw, Eye, CheckCircle, Clock, XCircle, ChevronDown, UserPlus } from 'lucide-react';
import { usePurchases, useCreatePurchase, useSuppliers } from '../hooks/useInventory';
import type { Purchase, Supplier } from '@restaurant-pos/types';

export const PurchasesPage: React.FC = () => {
  const [page] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, refetch, isFetching } = usePurchases({ page, limit: 10, search: debouncedSearch });
  const purchases: Purchase[] = data?.data?.items || [];

  // Fetch active suppliers from backend
  const { data: suppliersData, isLoading: isLoadingSuppliers } = useSuppliers({ isActive: true, limit: 100 });
  const activeSuppliers: Supplier[] = useMemo(() => suppliersData?.data?.items || [], [suppliersData]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPurchase, setNewPurchase] = useState({
    supplierId: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const [supplierSearchTerm, setSupplierSearchTerm] = useState('');

  // Filter suppliers by search term (name or contactPerson)
  const filteredSuppliers = useMemo(() => {
    if (!supplierSearchTerm.trim()) return activeSuppliers;
    const term = supplierSearchTerm.toLowerCase();
    return activeSuppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(term) ||
        (s.contactPerson && s.contactPerson.toLowerCase().includes(term))
    );
  }, [activeSuppliers, supplierSearchTerm]);

  // Currently selected supplier details for UI & debugging display
  const selectedSupplier = useMemo(
    () => activeSuppliers.find((s) => s._id === newPurchase.supplierId),
    [activeSuppliers, newPurchase.supplierId]
  );

  const createMutation = useCreatePurchase();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(
      {
        supplierId: newPurchase.supplierId || undefined,
        date: newPurchase.date,
        notes: newPurchase.notes,
        status: 'draft',
      },
      {
        onSuccess: () => {
          setIsAddModalOpen(false);
          setNewPurchase({ supplierId: '', date: new Date().toISOString().split('T')[0], notes: '' });
          setSupplierSearchTerm('');
        },
      }
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
            <CheckCircle className="w-3 h-3" /> Completed
          </span>
        );
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-semibold">
            <Clock className="w-3 h-3" /> Draft
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
            <XCircle className="w-3 h-3" /> Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Purchase Orders</h2>
          <p className="text-sm text-slate-500">Manage incoming inventory and supplier orders</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="btn-secondary flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="btn-primary flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Purchase
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border shadow-xs flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search PO number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading purchases...</div>
        ) : purchases.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No purchases found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b text-xs font-bold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">PO Number</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3 text-right">Total Amount</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {purchases.map((purchase) => (
                  <tr key={purchase._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-blue-600 font-semibold">{purchase.purchaseNumber}</td>
                    <td className="px-4 py-3 text-slate-700">{new Date(purchase.purchaseDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {typeof purchase.supplier === 'object' && purchase.supplier ? purchase.supplier.name : 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      ₹{purchase.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">{getStatusBadge(purchase.status)}</td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button className="text-slate-500 hover:text-blue-600 transition-colors">
                        <Eye className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Purchase Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold mb-4">Create Purchase Order (Draft)</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Supplier</label>
                {isLoadingSuppliers ? (
                  <div className="w-full border rounded-lg p-2 bg-slate-50 text-slate-400 text-sm italic">
                    Loading suppliers...
                  </div>
                ) : activeSuppliers.length === 0 ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800 space-y-2">
                    <p>No active suppliers found.</p>
                    <a
                      href="/inventory/suppliers"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      <UserPlus className="w-3.5 h-3.5" /> + Add Supplier
                    </a>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeSuppliers.length > 3 && (
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search supplier name or contact..."
                          value={supplierSearchTerm}
                          onChange={(e) => setSupplierSearchTerm(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 border rounded-lg text-xs bg-slate-50 focus:ring-1 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    )}
                    <div className="relative">
                      <select
                        required
                        className="w-full border rounded-lg p-2 pr-8 appearance-none bg-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                        value={newPurchase.supplierId}
                        onChange={(e) => setNewPurchase({ ...newPurchase, supplierId: e.target.value })}
                      >
                        <option value="">-- Select Supplier --</option>
                        {filteredSuppliers.map((supplier) => (
                          <option key={supplier._id} value={supplier._id}>
                            {supplier.name} {supplier.contactPerson ? `(${supplier.contactPerson})` : ''}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>

                    {selectedSupplier && (
                      <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                        <div className="font-semibold text-slate-700">
                          Selected Supplier: <span className="text-emerald-700">{selectedSupplier.name}</span>
                        </div>
                        <div className="font-mono text-slate-500 text-[11px]">
                          Supplier ID: <span className="text-slate-800 font-semibold">{selectedSupplier._id}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  className="w-full border rounded-lg p-2 text-sm"
                  value={newPurchase.date}
                  onChange={(e) => setNewPurchase({ ...newPurchase, date: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea
                  rows={2}
                  className="w-full border rounded-lg p-2 resize-none text-sm"
                  value={newPurchase.notes}
                  onChange={(e) => setNewPurchase({ ...newPurchase, notes: e.target.value })}
                  placeholder="e.g. Monthly coffee bean stock purchase"
                ></textarea>
              </div>

              <p className="text-xs text-amber-600 mt-2">Note: Items are added in the next step.</p>

              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 text-sm font-semibold cursor-pointer"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
