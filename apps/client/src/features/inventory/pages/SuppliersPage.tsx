import React, { useState } from 'react';
import { Plus, Search, RefreshCw, Edit2, Trash2, CheckCircle2, XCircle, Phone, Mail } from 'lucide-react';
import { useSuppliers, useCreateSupplier } from '../hooks/useInventory';
import type { Supplier } from '@restaurant-pos/types';

export const SuppliersPage: React.FC = () => {
  const [page] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, refetch, isFetching } = useSuppliers({ page, limit: 10, search: debouncedSearch });
  const suppliers: Supplier[] = data?.data?.items || [];

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSupplier, setNewSupplier] = useState({ name: '', contactPerson: '', phone: '', email: '', gstNumber: '' });
  const createMutation = useCreateSupplier();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(newSupplier, {
      onSuccess: () => {
        setIsAddModalOpen(false);
        setNewSupplier({ name: '', contactPerson: '', phone: '', email: '', gstNumber: '' });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Suppliers</h2>
          <p className="text-sm text-slate-500">Manage vendor details and contacts</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => refetch()} disabled={isFetching} className="btn-secondary flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium">
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="btn-primary flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" /> Add Supplier
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border shadow-xs flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search suppliers by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading suppliers...</div>
        ) : suppliers.length === 0 ? (
           <div className="p-12 text-center text-slate-500">No suppliers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b text-xs font-bold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Supplier Name</th>
                  <th className="px-4 py-3">Contact Person</th>
                  <th className="px-4 py-3">Contact Details</th>
                  <th className="px-4 py-3">GST Number</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {suppliers.map((supplier) => (
                  <tr key={supplier._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900">{supplier.name}</td>
                    <td className="px-4 py-3 text-slate-700">{supplier.contactPerson || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        {supplier.phone && <div className="flex items-center gap-1 text-xs text-slate-600"><Phone className="w-3 h-3"/> {supplier.phone}</div>}
                        {supplier.email && <div className="flex items-center gap-1 text-xs text-slate-600"><Mail className="w-3 h-3"/> {supplier.email}</div>}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{supplier.gstNumber || '-'}</td>
                    <td className="px-4 py-3 text-center">
                      {supplier.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold"><CheckCircle2 className="w-3 h-3"/> Active</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold"><XCircle className="w-3 h-3"/> Inactive</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button className="text-slate-400 hover:text-amber-600 transition-colors"><Edit2 className="w-4 h-4 inline" /></button>
                      <button className="text-slate-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4 inline" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Supplier Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold mb-4">Add Supplier</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Company / Supplier Name</label>
                <input required type="text" className="w-full border rounded-lg p-2" value={newSupplier.name} onChange={e => setNewSupplier({...newSupplier, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Contact Person</label>
                  <input type="text" className="w-full border rounded-lg p-2" value={newSupplier.contactPerson} onChange={e => setNewSupplier({...newSupplier, contactPerson: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input type="text" className="w-full border rounded-lg p-2" value={newSupplier.phone} onChange={e => setNewSupplier({...newSupplier, phone: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input type="email" className="w-full border rounded-lg p-2" value={newSupplier.email} onChange={e => setNewSupplier({...newSupplier, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">GST Number</label>
                  <input type="text" className="w-full border rounded-lg p-2" value={newSupplier.gstNumber} onChange={e => setNewSupplier({...newSupplier, gstNumber: e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                  {createMutation.isPending ? 'Saving...' : 'Save Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
