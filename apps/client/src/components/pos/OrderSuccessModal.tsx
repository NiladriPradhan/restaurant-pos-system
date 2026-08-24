import React from 'react';
import {
  CheckCircle2,
  Receipt,
  ShoppingBag,
  Phone,
  X,
  RefreshCw,
} from 'lucide-react';

interface OrderItem {
  itemName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface OrderSuccessData {
  orderNumber: string;
  invoiceNumber: string;
  customerName?: string;
  customerPhone?: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  grandTotal: number;
  orderStatus: string;
  notes?: string;
  cashierName?: string;
  createdAt?: string;
}

interface OrderSuccessModalProps {
  order: OrderSuccessData;
  onNewOrder: () => void;
  onClose: () => void;
  onProcessPayment?: () => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  onNewOrder,
  onClose,
  onProcessPayment,
}) => {
  const formatCurrency = (val: number) => `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const formattedDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : new Date().toLocaleString('en-IN');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        {/* Success Banner */}
        <div className="bg-emerald-600 text-white p-5 sm:p-6 text-center relative">
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute right-4 top-4 text-emerald-200 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 ring-4 ring-white/30">
            <CheckCircle2 className="w-9 h-9 text-white" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">Order Created!</h2>
          <p className="text-emerald-100 text-xs mt-1">
            Order has been saved to the system successfully.
          </p>
        </div>

        {/* Order Meta */}
        <div className="p-5 space-y-4">
          {/* Invoice / Order Numbers */}
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                <Receipt className="w-3 h-3" />
                <span>Invoice #</span>
              </div>
              <p className="font-bold text-sm text-blue-700 font-mono">{order.invoiceNumber}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                <ShoppingBag className="w-3 h-3" />
                <span>Order #</span>
              </div>
              <p className="font-bold text-sm text-slate-800 font-mono">{order.orderNumber}</p>
            </div>
          </div>

          {/* Customer Info */}
          {(order.customerName || order.customerPhone) && (
            <div className="flex items-center gap-3 bg-blue-50 p-3 rounded-xl border border-blue-200/80 text-xs">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold uppercase text-sm shrink-0">
                {order.customerName ? order.customerName.charAt(0) : 'W'}
              </div>
              <div>
                <p className="font-bold text-slate-900">{order.customerName || 'Walk-in Customer'}</p>
                {order.customerPhone && (
                  <p className="text-slate-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {order.customerPhone}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Item Lines */}
          <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="flex items-center justify-between font-bold text-[10px] text-slate-400 uppercase tracking-wider pb-1.5 border-b border-slate-200">
              <span>Item</span>
              <span>Qty × Price</span>
              <span>Total</span>
            </div>
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-0.5">
                <span className="font-medium text-slate-800 truncate flex-1 pr-2">{item.itemName}</span>
                <span className="text-slate-500 shrink-0 mr-4">
                  {item.quantity} × ₹{item.price}
                </span>
                <span className="font-semibold text-slate-900 shrink-0">
                  ₹{item.subtotal.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold">{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount</span>
                <span>- {formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            {order.taxAmount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Tax (GST)</span>
                <span className="font-semibold">{formatCurrency(order.taxAmount)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-extrabold text-slate-900">
              <span>Grand Total</span>
              <span className="text-blue-600 text-lg">{formatCurrency(order.grandTotal)}</span>
            </div>
          </div>

          {/* Order Status Badge */}
          <div className="flex items-center justify-between text-xs bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
            <div className="flex items-center gap-2 text-amber-800">
              <ShoppingBag className="w-4 h-4 text-amber-600" />
              <span className="font-semibold">Order Status:</span>
              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 font-bold rounded-md uppercase text-[10px] tracking-wider">
                {order.orderStatus}
              </span>
            </div>
            <span className="text-slate-400">{formattedDate}</span>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600">
              <span className="font-semibold text-slate-700">Notes: </span>
              <span className="italic">{order.notes}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <button
              onClick={onClose}
              className="py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              View Orders
            </button>
            {onProcessPayment && (
              <button
                onClick={onProcessPayment}
                className="py-2.5 text-sm font-bold text-white bg-green-600 hover:bg-green-700 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
              >
                Process Payment
              </button>
            )}
            <button
              onClick={onNewOrder}
              className="py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>New Order</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
