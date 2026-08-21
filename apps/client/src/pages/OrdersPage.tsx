/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Eye, Printer, RefreshCw, Search, ChefHat, CheckCircle2, Flame, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersApi } from '../api/orders.api';
import { receiptsApi } from '../api/receipts.api';
import { kitchenApi } from '../api/kitchen.api';
import { useAuth } from '../contexts/AuthContext';
import {
  ReceiptPreviewModal,
  ReprintDialog,
  mapReceiptApiToReceiptData,
  type ReceiptData,
} from '../components/printing';

interface OrderRow {
  _id: string;
  orderNumber: string;
  invoiceNumber: string;
  grandTotal: number;
  orderStatus: string;
  kitchenStatus?: string;
  fulfillmentStatus?: string;
  paymentStatus: string;
  createdAt: string;
  customer?: { name?: string; phone?: string } | null;
}

export const OrdersPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, hasPermission } = useAuth();
  const roleLower = user?.role?.toLowerCase() || '';
  const isKitchenStaff = roleLower === 'kitchen';

  const canViewReceipt =
    !isKitchenStaff &&
    (hasPermission('receipts.view') ||
      ['admin', 'manager', 'cashier', 'waiter'].includes(roleLower));
  const canPrint =
    !isKitchenStaff &&
    (hasPermission('receipts.print') ||
      ['admin', 'manager', 'cashier'].includes(roleLower));
  const canReprint =
    !isKitchenStaff &&
    (hasPermission('receipts.reprint') ||
      ['admin', 'manager', 'cashier'].includes(roleLower));

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingActionId, setLoadingActionId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [reprintOpen, setReprintOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ordersApi.getOrders({ limit: 50, search: search || undefined });
      const list = res?.data?.orders || res?.data?.items || res?.data || [];
      setOrders(Array.isArray(list) ? list : []);
    } catch {
      toast.error('Failed to load orders.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadOrders, 300);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  useEffect(() => {
    if (id && canViewReceipt) {
      openReceiptPreview(id, 'view');
    }
  }, [id, canViewReceipt]);

  const openReceiptPreview = async (orderId: string, mode: 'view' | 'print' | 'reprint') => {
    if (!canViewReceipt) {
      toast.error('You do not have permission to view receipts.');
      return;
    }

    setLoadingActionId(`${orderId}-${mode}`);
    try {
      let res;
      if (mode === 'reprint' && canReprint) {
        res = await receiptsApi.reprintReceipt(orderId);
      } else if (mode === 'print' && canPrint) {
        res = await receiptsApi.printReceipt(orderId);
      } else {
        res = await receiptsApi.getReceiptByOrder(orderId);
      }

      if (res?.success && res.data) {
        setReceiptData(mapReceiptApiToReceiptData(res.data));
        setSelectedOrderId(orderId);
        setPreviewOpen(true);
      } else {
        toast.error('Failed to load receipt details.');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Unable to load receipt.');
    } finally {
      setLoadingActionId(null);
    }
  };

  const handleUpdateKitchenStatus = async (orderId: string, nextStatus: string) => {
    setLoadingActionId(`${orderId}-kitchen`);
    try {
      await kitchenApi.updateKitchenStatus(orderId, nextStatus);
      toast.success(`Kitchen status updated to ${nextStatus}`);
      await loadOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update kitchen status');
    } finally {
      setLoadingActionId(null);
    }
  };

  const handleMarkServed = async (orderId: string) => {
    setLoadingActionId(`${orderId}-served`);
    try {
      await ordersApi.updateFulfillmentStatus(orderId, 'SERVED');
      toast.success('Order marked as SERVED');
      await loadOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update fulfillment status');
    } finally {
      setLoadingActionId(null);
    }
  };

  const statusBadge = (status: string) => {
    const s = (status || '').toLowerCase();
    const colors: Record<string, string> = {
      completed: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
      paid: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
      open: 'bg-blue-100 text-blue-800 border border-blue-200',
      pending: 'bg-amber-100 text-amber-800 border border-amber-200',
      cancelled: 'bg-red-100 text-red-800 border border-red-200',
      new: 'bg-cyan-100 text-cyan-800 border border-cyan-200',
      accepted: 'bg-indigo-100 text-indigo-800 border border-indigo-200',
      preparing: 'bg-amber-100 text-amber-800 border border-amber-200',
      ready: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
      served: 'bg-purple-100 text-purple-800 border border-purple-200',
    };
    return colors[s] || 'bg-slate-100 text-slate-700 border border-slate-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            {isKitchenStaff ? 'Kitchen Order Preparation' : 'Order History'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isKitchenStaff
              ? 'Manage live food preparation queue and kitchen statuses'
              : 'View orders and print thermal or PDF tax receipts'}
          </p>
        </div>
        <div className="flex gap-2">
          {canReprint && (
            <button
              type="button"
              onClick={() => setReprintOpen(true)}
              className="px-4 py-2 text-sm font-medium text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg flex items-center gap-2 transition-colors shadow-xs"
            >
              <Search className="w-4 h-4" />
              Reprint by Invoice #
            </button>
          )}
          <button
            type="button"
            onClick={loadOrders}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-2 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="relative mb-4">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, invoice #, or customer..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2.5 pr-3">Order #</th>
                <th className="py-2.5 pr-3">Invoice #</th>
                <th className="py-2.5 pr-3">Customer</th>
                <th className="py-2.5 pr-3">Total</th>
                <th className="py-2.5 pr-3">Order Status</th>
                <th className="py-2.5 pr-3">Kitchen Status</th>
                <th className="py-2.5 pr-3">Date</th>
                {!isKitchenStaff && <th className="py-2.5 text-right pr-2">Receipt Actions</th>}
                {isKitchenStaff && <th className="py-2.5 text-right pr-2">Kitchen Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isKitchenStaff ? 8 : 8} className="py-8 text-center text-slate-500">
                    Loading orders…
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={isKitchenStaff ? 8 : 8} className="py-8 text-center text-slate-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const isCancelled =
                    (order.orderStatus || '').toLowerCase() === 'cancelled' ||
                    (order.orderStatus || '').toLowerCase() === 'voided';
                  const isPrintable =
                    !isCancelled &&
                    ((order.paymentStatus || '').toLowerCase() === 'paid' ||
                      (order.orderStatus || '').toLowerCase() === 'completed' ||
                      Boolean(order.invoiceNumber));

                  const kStatusUpper = (order.kitchenStatus || 'NEW').toUpperCase();
                  const isLoadingKitchen = loadingActionId === `${order._id}-kitchen`;
                  const isLoadingServed = loadingActionId === `${order._id}-served`;
                  const isLoadingView = loadingActionId === `${order._id}-view`;
                  const isLoadingPrint = loadingActionId === `${order._id}-print`;
                  const isLoadingReprint = loadingActionId === `${order._id}-reprint`;

                  return (
                    <tr key={order._id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 pr-3 font-mono text-xs font-semibold text-slate-800">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs text-blue-700 font-medium">
                        {order.invoiceNumber || '—'}
                      </td>
                      <td className="py-3 pr-3">
                        <span className="font-medium text-slate-700">
                          {order.customer?.name || 'Walk-in Customer'}
                        </span>
                        {order.customer?.phone && (
                          <span className="block text-xs text-slate-400">{order.customer.phone}</span>
                        )}
                      </td>
                      <td className="py-3 pr-3 font-bold text-slate-900">
                        ₹{(order.grandTotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadge(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus || 'OPEN'}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadge(
                            kStatusUpper
                          )}`}
                        >
                          {kStatusUpper}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })
                          : '—'}
                      </td>

                      {/* Render Kitchen Actions for Kitchen Staff */}
                      {isKitchenStaff && (
                        <td className="py-3 text-right pr-2">
                          <div className="flex justify-end items-center gap-1.5">
                            {isCancelled ? (
                              <span className="text-xs text-slate-400 italic">Cancelled</span>
                            ) : kStatusUpper === 'NEW' ? (
                              <button
                                type="button"
                                disabled={Boolean(loadingActionId)}
                                onClick={() => handleUpdateKitchenStatus(order._id, 'ACCEPTED')}
                                className="px-2.5 py-1 text-xs font-semibold text-cyan-950 bg-cyan-400 hover:bg-cyan-300 rounded-md flex items-center gap-1 transition-colors disabled:opacity-50"
                              >
                                <ArrowRight className={`w-3.5 h-3.5 ${isLoadingKitchen ? 'animate-spin' : ''}`} />
                                Accept
                              </button>
                            ) : kStatusUpper === 'ACCEPTED' ? (
                              <button
                                type="button"
                                disabled={Boolean(loadingActionId)}
                                onClick={() => handleUpdateKitchenStatus(order._id, 'PREPARING')}
                                className="px-2.5 py-1 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md flex items-center gap-1 transition-colors disabled:opacity-50"
                              >
                                <Flame className={`w-3.5 h-3.5 ${isLoadingKitchen ? 'animate-spin' : ''}`} />
                                Start Prep
                              </button>
                            ) : kStatusUpper === 'PREPARING' ? (
                              <button
                                type="button"
                                disabled={Boolean(loadingActionId)}
                                onClick={() => handleUpdateKitchenStatus(order._id, 'READY')}
                                className="px-2.5 py-1 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md flex items-center gap-1 transition-colors disabled:opacity-50"
                              >
                                <CheckCircle2 className={`w-3.5 h-3.5 ${isLoadingKitchen ? 'animate-spin' : ''}`} />
                                Mark Ready
                              </button>
                            ) : kStatusUpper === 'READY' ? (
                              <button
                                type="button"
                                disabled={Boolean(loadingActionId)}
                                onClick={() => handleMarkServed(order._id)}
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-md flex items-center gap-1 transition-colors disabled:opacity-50"
                              >
                                <ChefHat className={`w-3.5 h-3.5 ${isLoadingServed ? 'animate-spin' : ''}`} />
                                Mark Served
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400 font-medium">Done</span>
                            )}
                          </div>
                        </td>
                      )}

                      {/* Render Receipt Actions for Non-Kitchen Staff */}
                      {!isKitchenStaff && (
                        <td className="py-3 text-right pr-2">
                          <div className="flex justify-end items-center gap-1.5">
                            {canViewReceipt && isPrintable && (
                              <button
                                type="button"
                                title="View & Preview Receipt"
                                disabled={Boolean(loadingActionId)}
                                onClick={() => openReceiptPreview(order._id, 'view')}
                                className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md flex items-center gap-1 transition-colors disabled:opacity-50"
                              >
                                <Eye className={`w-3.5 h-3.5 ${isLoadingView ? 'animate-spin' : ''}`} />
                                View
                              </button>
                            )}
                            {canPrint && isPrintable && (
                              <button
                                type="button"
                                title="Print Receipt (58mm / 80mm / A4)"
                                disabled={Boolean(loadingActionId)}
                                onClick={() => openReceiptPreview(order._id, 'print')}
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md flex items-center gap-1 transition-colors shadow-xs disabled:opacity-50"
                              >
                                <Printer className={`w-3.5 h-3.5 ${isLoadingPrint ? 'animate-spin' : ''}`} />
                                Print
                              </button>
                            )}
                            {canReprint && isPrintable && (
                              <button
                                type="button"
                                title="Reprint Receipt (Duplicate COPY)"
                                disabled={Boolean(loadingActionId)}
                                onClick={() => openReceiptPreview(order._id, 'reprint')}
                                className="px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-md flex items-center gap-1 transition-colors disabled:opacity-50"
                              >
                                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReprint ? 'animate-spin' : ''}`} />
                                Reprint
                              </button>
                            )}
                            {isCancelled && (
                              <span className="text-xs text-slate-400 italic pr-2">Order Cancelled</span>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {receiptData && previewOpen && (
        <ReceiptPreviewModal
          isOpen={previewOpen}
          onClose={() => setPreviewOpen(false)}
          data={receiptData}
          orderId={selectedOrderId}
          canPrint={canPrint}
          canReprint={canReprint}
        />
      )}

      {canReprint && (
        <ReprintDialog isOpen={reprintOpen} onClose={() => setReprintOpen(false)} />
      )}
    </div>
  );
};
