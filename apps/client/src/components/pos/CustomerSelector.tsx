/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useEffect } from 'react';
import { User, Search, UserPlus, X, Phone, Check, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { customersApi } from '../../api/customers.api';
import type { Customer } from '@restaurant-pos/types';

interface CustomerSelectorProps {
  selectedCustomer: Customer | null;
  onSelectCustomer: (customer: Customer | null) => void;
}

export const CustomerSelector: React.FC<CustomerSelectorProps> = ({
  selectedCustomer,
  onSelectCustomer,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [searching, setSearching] = useState<boolean>(false);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  // Quick Add Customer Modal
  const [isQuickAddOpen, setIsQuickAddOpen] = useState<boolean>(false);
  const [quickName, setQuickName] = useState<string>('');
  const [quickPhone, setQuickPhone] = useState<string>('');
  const [quickEmail, setQuickEmail] = useState<string>('');
  const [creating, setCreating] = useState<boolean>(false);

  // Search logic
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await customersApi.searchCustomers(searchQuery.trim());
        if (res?.success && Array.isArray(res.data)) {
          setSearchResults(res.data);
          setShowDropdown(true);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelect = (customer: Customer) => {
    onSelectCustomer(customer);
    setShowDropdown(false);
    setSearchQuery('');
  };

  const handleSetWalkIn = () => {
    onSelectCustomer(null);
    setShowDropdown(false);
    setSearchQuery('');
  };

  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim() || !quickPhone.trim()) {
      toast.error('Name and Phone are required for customer registration.');
      return;
    }

    setCreating(true);
    try {
      const res = await customersApi.createCustomer({
        name: quickName.trim(),
        phone: quickPhone.trim(),
        email: quickEmail.trim() || undefined,
        customerType: 'Registered',
        status: 'Active',
      });

      if (res?.success && res.data) {
        toast.success('Customer registered & selected!');
        onSelectCustomer(res.data);
        setIsQuickAddOpen(false);
        setQuickName('');
        setQuickPhone('');
        setQuickEmail('');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to register customer.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-blue-600" />
          <span>Customer Information</span>
        </span>

        <button
          onClick={() => setIsQuickAddOpen(true)}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors"
        >
          <UserPlus className="w-3 h-3" />
          <span>+ Quick Add</span>
        </button>
      </div>

      {/* Selected Customer Card or Search */}
      {selectedCustomer ? (
        <div className="bg-white p-3 rounded-xl border border-blue-200 shadow-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0 uppercase">
              {selectedCustomer.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-slate-900 truncate">{selectedCustomer.name}</p>
                <span className="px-1.5 py-0.2 text-[10px] font-semibold bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200">
                  {selectedCustomer.customerType || 'Registered'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                <Phone className="w-3 h-3 text-slate-400" />
                <span>{selectedCustomer.phone || 'No phone'}</span>
                {selectedCustomer.loyaltyPoints !== undefined && (
                  <span className="text-purple-600 font-semibold ml-1">
                    • {selectedCustomer.loyaltyPoints} Pts
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={handleSetWalkIn}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
            title="Switch to Walk-in Customer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="relative">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Default: Walk-in Customer (Search name or phone...)"
              className="w-full pl-9 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder:text-slate-400 font-medium"
            />
            {searching ? (
              <RefreshCw className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-blue-500 animate-spin" />
            ) : searchQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl border border-slate-200 shadow-lg z-30 max-h-48 overflow-y-auto divide-y divide-slate-100">
              {searchResults.length === 0 ? (
                <div className="p-3 text-xs text-slate-500 text-center">
                  No registered customer found for "{searchQuery}".
                </div>
              ) : (
                searchResults.map((cust) => (
                  <button
                    key={cust._id || cust.id}
                    onClick={() => handleSelect(cust)}
                    className="w-full text-left p-2.5 hover:bg-blue-50/80 transition-colors flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{cust.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {cust.phone || 'No phone'} • {cust.customerType}
                      </p>
                    </div>
                    <Check className="w-4 h-4 text-blue-600" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Quick Add Customer Modal */}
      {isQuickAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Quick Register Customer</h3>
              </div>
              <button
                onClick={() => setIsQuickAddOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleQuickAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
                <input
                  type="text"
                  required
                  value={quickPhone}
                  onChange={(e) => setQuickPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsQuickAddOpen(false)}
                  className="px-3 py-1.5 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-1.5 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl disabled:opacity-50"
                >
                  {creating ? 'Saving...' : 'Add & Select'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
