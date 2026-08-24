/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  X,
  Phone,
  Mail,
  Award,
  ShoppingBag,
  UserCheck,
  UserPlus,
  AlertTriangle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { customersApi } from '../api/customers.api';
import type { Customer, CustomerType, CustomerStatus, CustomerGender } from '@restaurant-pos/types';
import { useAuth } from '../contexts/AuthContext';

export const CustomersPage: React.FC = () => {
  const { user, hasPermission } = useAuth();

  // Permission Checks
  const canView = hasPermission('customers.read') || ['admin', 'manager', 'cashier', 'waiter'].includes(user?.role?.toLowerCase() || '');
  const canCreate = hasPermission('customers.create') || ['admin', 'manager', 'cashier', 'waiter'].includes(user?.role?.toLowerCase() || '');
  const canEdit = hasPermission('customers.update') || ['admin', 'manager', 'cashier'].includes(user?.role?.toLowerCase() || '');
  const canDelete = hasPermission('customers.delete') || ['admin', 'manager'].includes(user?.role?.toLowerCase() || '');

  // State Management
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Pagination & Filtering
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Modals & Sliders
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  // Form Fields
  const [formName, setFormName] = useState<string>('');
  const [formPhone, setFormPhone] = useState<string>('');
  const [formEmail, setFormEmail] = useState<string>('');
  const [formGender, setFormGender] = useState<CustomerGender>('');
  const [formDob, setFormDob] = useState<string>('');
  const [formAddress, setFormAddress] = useState<string>('');
  const [formType, setFormType] = useState<CustomerType>('Registered');
  const [formStatus, setFormStatus] = useState<CustomerStatus>('Active');
  const [formLoyaltyPoints, setFormLoyaltyPoints] = useState<number>(0);
  const [formNotes, setFormNotes] = useState<string>('');

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Load Customers
  const loadCustomers = useCallback(async () => {
    if (!canView) return;
    setLoading(true);
    try {
      const res = await customersApi.getCustomers({
        page,
        limit,
        search: debouncedSearch,
        customerType: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        sortBy,
        sortOrder,
      });

      if (res?.success && res?.data?.items) {
        setCustomers(res.data.items);
        if (res.data.pagination) {
          setTotalItems(res.data.pagination.totalItems);
          setTotalPages(res.data.pagination.totalPages);
        }
      } else {
        setCustomers([]);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to fetch customers.');
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, typeFilter, statusFilter, sortBy, sortOrder, canView]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  // Populate form for Create or Edit
  const openCreateModal = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setFormGender('');
    setFormDob('');
    setFormAddress('');
    setFormType('Registered');
    setFormStatus('Active');
    setFormLoyaltyPoints(0);
    setFormNotes('');
    setIsCreateOpen(true);
  };

  const openEditModal = (c: Customer) => {
    setEditingCustomer(c);
    setFormName(c.name);
    setFormPhone(c.phone || '');
    setFormEmail(c.email || '');
    setFormGender((c.gender as CustomerGender) || '');
    const dobStr = c.dateOfBirth ? String(c.dateOfBirth).split('T')[0] : '';
    setFormDob(dobStr || '');
    setFormAddress(c.address || '');
    setFormType(c.customerType);
    setFormStatus(c.status);
    setFormLoyaltyPoints(c.loyaltyPoints || 0);
    setFormNotes(c.notes || '');
    setIsCreateOpen(true);
  };

  // Submit Handler
  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      toast.error('Customer name is required.');
      return;
    }

    if (formType === 'Registered' && !formPhone.trim()) {
      toast.error('Phone number is required for registered customers.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formName.trim(),
        phone: formPhone.trim(),
        email: formEmail.trim(),
        gender: formGender,
        dateOfBirth: formDob || undefined,
        address: formAddress.trim(),
        customerType: formType,
        status: formStatus,
        loyaltyPoints: Number(formLoyaltyPoints),
        notes: formNotes.trim(),
      };

      if (editingCustomer) {
        const id = editingCustomer._id || editingCustomer.id || '';
        await customersApi.updateCustomer(id, payload);
        toast.success('Customer updated successfully!');
      } else {
        await customersApi.createCustomer(payload);
        toast.success('New customer created successfully!');
      }

      setIsCreateOpen(false);
      setEditingCustomer(null);
      await loadCustomers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save customer.');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Handler
  const handleDeleteCustomer = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget._id || deleteTarget.id || '';
    setSubmitting(true);
    try {
      await customersApi.deleteCustomer(id);
      toast.success(`Customer "${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
      await loadCustomers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete customer.');
    } finally {
      setSubmitting(false);
    }
  };

  // View Customer Details
  const handleViewCustomer = async (c: Customer) => {
    setSelectedCustomer(c);
    setOrdersLoading(true);
    setCustomerOrders([]);
    try {
      const id = c._id || c.id || '';
      const res = await customersApi.getCustomerOrders(id, { limit: 10 });
      if (res?.success && res?.data?.items) {
        setCustomerOrders(res.data.items);
      }
    } catch {
      setCustomerOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
        <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-bold text-slate-800 mb-1">Access Restricted</h2>
        <p className="text-sm text-slate-500 max-w-md text-center">
          You do not have permission to view Customer Management. Please contact your manager or system administrator.
        </p>
      </div>
    );
  }

  // Summary Metrics
  const registeredCount = customers.filter((c) => c.customerType?.toLowerCase().includes('register')).length;
  const walkInCount = customers.filter((c) => c.customerType?.toLowerCase().includes('walk')).length;
  const totalLoyaltyPoints = customers.reduce((acc, c) => acc + (c.loyaltyPoints || 0), 0);

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Customer Management</h1>
          </div>
          <p className="text-sm text-slate-500">
            View & update customer profiles, order history, and loyalty points.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadCustomers()}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {canCreate && (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Customer</span>
            </button>
          )}
        </div>
      </div>

      {/* ── KPI Stat Cards ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Customers</p>
            <p className="text-2xl font-bold text-slate-900">{totalItems}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Registered</p>
            <p className="text-2xl font-bold text-slate-900">{registeredCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Walk-in</p>
            <p className="text-2xl font-bold text-slate-900">{walkInCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Loyalty Points</p>
            <p className="text-2xl font-bold text-slate-900">{totalLoyaltyPoints}</p>
          </div>
        </div>
      </div>

      {/* ── Search & Filter Toolbar ─────────────────────────────────────── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search Box */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, phone, or Customer ID..."
            className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Customer Type Filter */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-medium text-slate-500">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="Registered">Registered</option>
              <option value="Walk-in">Walk-in</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <span className="text-xs font-medium text-slate-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-medium text-slate-500">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
            >
              <option value="createdAt">Date Created</option>
              <option value="name">Name</option>
              <option value="totalSpending">Total Spending</option>
              <option value="totalOrders">Total Orders</option>
              <option value="loyaltyPoints">Loyalty Points</option>
            </select>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 ml-1"
              title="Toggle Sort Order"
            >
              {sortOrder.toUpperCase()}
            </button>
          </div>
        </div>
      </div>

      {/* ── Customers Data Table ────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-sm text-slate-500">Loading customers database...</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-800 mb-1">No Customers Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              {searchQuery || typeFilter !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your search query or clear existing filters.'
                : 'Get started by creating your first registered customer or walk-in profile.'}
            </p>
            {canCreate && (
              <button
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Customer</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Customer ID</th>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Phone / Email</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-center">Orders</th>
                  <th className="py-3.5 px-4 text-right">Total Spending</th>
                  <th className="py-3.5 px-4 text-center">Loyalty Pts</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {customers.map((c) => {
                  const id = c._id || c.id || '';
                  const isWalkIn = c.customerType?.toLowerCase().includes('walk');
                  const isActive = c.status?.toLowerCase() === 'active';

                  return (
                    <tr key={id} className="hover:bg-slate-50/60 transition-colors group">
                      {/* Code */}
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-blue-600">
                        {c.customerCode || `CUS-${id.substring(18)}`}
                      </td>

                      {/* Name & Gender */}
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs uppercase">
                            {c.name ? c.name.charAt(0) : 'C'}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 leading-tight">{c.name}</p>
                            {c.gender && (
                              <span className="text-[11px] text-slate-400 capitalize">{c.gender}</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Phone & Email */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          {c.phone ? (
                            <p className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-slate-400" />
                              {c.phone}
                            </p>
                          ) : (
                            <p className="text-xs text-slate-400 italic">No phone</p>
                          )}
                          {c.email && (
                            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                              <Mail className="w-3 h-3 text-slate-400" />
                              {c.email}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Customer Type Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${isWalkIn
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                        >
                          {c.customerType}
                        </span>
                      </td>

                      {/* Total Orders */}
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-800">
                        {c.totalOrders || 0}
                      </td>

                      {/* Total Spending */}
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                        ₹{(c.totalSpending || c.totalSpent || 0).toLocaleString('en-IN')}
                      </td>

                      {/* Loyalty Points */}
                      <td className="py-3.5 px-4 text-center font-semibold text-purple-700">
                        {c.loyaltyPoints || 0}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                            }`}
                        >
                          {isActive ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          {c.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleViewCustomer(c)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Profile & Orders"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {canEdit && (
                            <button
                              onClick={() => openEditModal(c)}
                              className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                              title="Edit Customer"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}

                          {canDelete && !isWalkIn && (
                            <button
                              onClick={() => setDeleteTarget(c)}
                              className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Customer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Showing <span className="font-semibold text-slate-700">{(page - 1) * limit + 1}</span> to{' '}
              <span className="font-semibold text-slate-700">{Math.min(page * limit, totalItems)}</span> of{' '}
              <span className="font-semibold text-slate-700">{totalItems}</span> customers
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-slate-700">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Modal: Create / Edit Customer ───────────────────────────────── */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingCustomer ? 'Edit Customer Profile' : 'Create New Customer'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingCustomer ? 'Update details and contact info' : 'Add walk-in or registered customer'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Phone Number {formType === 'Registered' ? '*' : '(Optional)'}
                  </label>
                  <input
                    type="text"
                    required={formType === 'Registered'}
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Gender
                  </label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as CustomerGender)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={formDob}
                    onChange={(e) => setFormDob(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  />
                </div>

                {/* Customer Type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Customer Type *
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as CustomerType)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-semibold"
                  >
                    <option value="Registered">Registered Customer</option>
                    <option value="Walk-in">Walk-in Customer</option>
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Status *
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as CustomerStatus)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>

                {/* Loyalty Points */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Initial Loyalty Points
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formLoyaltyPoints}
                    onChange={(e) => setFormLoyaltyPoints(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Address */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Address
                  </label>
                  <textarea
                    rows={2}
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder="Enter complete address..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                  />
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Staff Notes / Preference
                  </label>
                  <textarea
                    rows={2}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="e.g. VIP client, allergic to peanuts, less spicy..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                  <span>{editingCustomer ? 'Save Changes' : 'Create Customer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal / Drawer: Customer Profile Details ─────────────────────── */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-6 relative">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-bold uppercase shadow-lg">
                  {selectedCustomer.name ? selectedCustomer.name.charAt(0) : 'C'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white">{selectedCustomer.name}</h2>
                    <span className="px-2.5 py-0.5 text-xs font-semibold bg-blue-500/30 text-blue-200 border border-blue-400/30 rounded-full">
                      {selectedCustomer.customerCode}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 flex items-center gap-3">
                    <span>{selectedCustomer.customerType} Customer</span>
                    <span>•</span>
                    <span className="capitalize">Status: {selectedCustomer.status}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Profile Content */}
            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* Quick Metrics Grid */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-center">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Total Spending</p>
                  <p className="text-lg font-bold text-slate-900">
                    ₹{(selectedCustomer.totalSpending || selectedCustomer.totalSpent || 0).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-center">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Total Orders</p>
                  <p className="text-lg font-bold text-slate-900">{selectedCustomer.totalOrders || 0}</p>
                </div>

                <div className="bg-purple-50 p-4 rounded-xl border border-purple-200/80 text-center">
                  <p className="text-[11px] font-bold text-purple-600 uppercase tracking-wider mb-1">Loyalty Points</p>
                  <p className="text-lg font-bold text-purple-900">{selectedCustomer.loyaltyPoints || 0}</p>
                </div>
              </div>

              {/* Contact & Info */}
              <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-200">
                <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider">Contact & Profile</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Phone Number:</span>
                    <span className="font-semibold text-slate-800">{selectedCustomer.phone || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Email Address:</span>
                    <span className="font-semibold text-slate-800">{selectedCustomer.email || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Gender:</span>
                    <span className="font-semibold text-slate-800 capitalize">{selectedCustomer.gender || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Date of Birth:</span>
                    <span className="font-semibold text-slate-800">
                      {selectedCustomer.dateOfBirth
                        ? new Date(selectedCustomer.dateOfBirth).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block mb-0.5">Address:</span>
                    <span className="font-semibold text-slate-800">{selectedCustomer.address || 'N/A'}</span>
                  </div>
                  {selectedCustomer.notes && (
                    <div className="sm:col-span-2 pt-2 border-t border-slate-200">
                      <span className="text-slate-400 block mb-0.5 font-bold">Staff Notes:</span>
                      <span className="text-slate-700 italic bg-amber-50 p-2 rounded-lg border border-amber-100 block">
                        "{selectedCustomer.notes}"
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Order History */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-blue-600" />
                    <span>Recent Order History</span>
                  </h4>
                </div>

                {ordersLoading ? (
                  <div className="py-6 text-center text-xs text-slate-400">Loading customer order history...</div>
                ) : customerOrders.length === 0 ? (
                  <div className="p-6 text-center bg-slate-50 rounded-xl border border-slate-200/60 text-xs text-slate-400">
                    No order records found for this customer yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {customerOrders.map((ord: any) => (
                      <div
                        key={ord._id || ord.id}
                        className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{ord.orderNumber}</p>
                          <p className="text-[11px] text-slate-400">
                            {new Date(ord.createdAt).toLocaleDateString('en-IN')} • {ord.paymentMethod || 'Cash'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900">₹{(ord.total || ord.grandTotal || 0).toLocaleString('en-IN')}</p>
                          <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-full">
                            {ord.status || ord.orderStatus || 'Completed'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Delete Confirmation ──────────────────────────────────── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-6 text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">Delete Customer Profile?</h3>
            <p className="text-xs text-slate-500 mb-6">
              Are you sure you want to delete <span className="font-semibold text-slate-800">"{deleteTarget.name}"</span>? This customer record will be soft deleted.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCustomer}
                disabled={submitting}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
