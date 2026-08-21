import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Receipt, Eye, ArrowRight, Clock } from 'lucide-react';
import type { RecentOrderSummary } from '@restaurant-pos/types';

interface RecentOrdersTableProps {
  orders: RecentOrderSummary[];
  isLoading: boolean;
}

export const RecentOrdersTable: React.FC<RecentOrdersTableProps> = ({ orders, isLoading }) => {
  const navigate = useNavigate();

  const handleOrderClick = (orderId: string) => {
    navigate(`/orders/${orderId}`);
  };

  const getOrderStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      preparing: 'bg-blue-100 text-blue-800 border-blue-200',
      ready: 'bg-purple-100 text-purple-800 border-purple-200',
      served: 'bg-teal-100 text-teal-800 border-teal-200',
      completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
    };
    return map[status.toLowerCase()] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getPaymentStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      paid: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      refunded: 'bg-rose-100 text-rose-800 border-rose-200',
    };
    return map[status.toLowerCase()] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 animate-pulse">
        <div className="h-4 w-36 bg-slate-200 rounded-md" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 bg-slate-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-blue-600" />
            Recent Orders
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Real-time live order activity log</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline transition-colors"
        >
          <span>View All Orders</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-400">
              <th className="py-3 px-3">Invoice #</th>
              <th className="py-3 px-3">Customer</th>
              <th className="py-3 px-3">Cashier</th>
              <th className="py-3 px-3">Amount</th>
              <th className="py-3 px-3">Payment Status</th>
              <th className="py-3 px-3">Order Status</th>
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500 text-xs font-medium">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  No recent orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order._id}
                  onClick={() => handleOrderClick(order._id)}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                >
                  {/* Invoice # */}
                  <td className="py-3 px-3 font-mono text-xs font-bold text-blue-600 group-hover:underline">
                    {order.invoiceNumber || order.orderNumber}
                  </td>

                  {/* Customer */}
                  <td className="py-3 px-3 font-medium text-slate-800">
                    {order.customerName}
                  </td>

                  {/* Cashier */}
                  <td className="py-3 px-3 text-xs text-slate-600">
                    {order.cashierName}
                  </td>

                  {/* Amount */}
                  <td className="py-3 px-3 font-extrabold text-slate-900">
                    ₹{order.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>

                  {/* Payment Status */}
                  <td className="py-3 px-3">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getPaymentStatusBadge(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>

                  {/* Order Status */}
                  <td className="py-3 px-3">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getOrderStatusBadge(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="py-3 px-3 text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOrderClick(order._id);
                      }}
                      className="px-2.5 py-1 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors inline-flex items-center gap-1 border border-blue-200"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
