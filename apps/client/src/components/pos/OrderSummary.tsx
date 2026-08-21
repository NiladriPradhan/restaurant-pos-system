import React, { useState } from 'react';
import { Tag, FileText, PauseCircle, Send } from 'lucide-react';
import type { DiscountPayload } from '../../api/orders.api';

interface OrderSummaryProps {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  grandTotal: number;
  discount: DiscountPayload | undefined;
  notes: string;
  submitting: boolean;
  canCreateOrder: boolean;
  itemCount: number;
  onUpdateDiscount: (discount: DiscountPayload | undefined) => void;
  onUpdateNotes: (notes: string) => void;
  onHoldOrder: () => void;
  onSubmitOrder: () => void;
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  subtotal,
  taxAmount,
  discountAmount,
  grandTotal,
  discount,
  notes,
  submitting,
  canCreateOrder,
  itemCount,
  onUpdateDiscount,
  onUpdateNotes,
  onHoldOrder,
  onSubmitOrder,
}) => {
  const [showDiscountForm, setShowDiscountForm] = useState<boolean>(false);
  const [discType, setDiscType] = useState<'percentage' | 'fixed'>(discount?.type || 'percentage');
  const [discValue, setDiscValue] = useState<string>(discount?.value ? String(discount.value) : '');

  const handleApplyDiscount = () => {
    const val = parseFloat(discValue);
    if (!isNaN(val) && val > 0) {
      onUpdateDiscount({ type: discType, value: val });
    } else {
      onUpdateDiscount(undefined);
    }
    setShowDiscountForm(false);
  };

  const handleRemoveDiscount = () => {
    onUpdateDiscount(undefined);
    setDiscValue('');
    setShowDiscountForm(false);
  };

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Order Summary</h4>
        <button
          onClick={() => setShowDiscountForm(!showDiscountForm)}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-lg border border-blue-100 transition-colors"
        >
          <Tag className="w-3.5 h-3.5" />
          <span>{discount ? 'Edit Discount' : '+ Add Discount'}</span>
        </button>
      </div>

      {/* Discount Form Drawer */}
      {showDiscountForm && (
        <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 space-y-2 text-xs animate-in fade-in zoom-in-95 duration-100">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800">Apply Discount</span>
            {discount && (
              <button
                onClick={handleRemoveDiscount}
                className="text-red-600 font-semibold hover:underline"
              >
                Remove
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={discType}
              onChange={(e) => setDiscType(e.target.value as 'percentage' | 'fixed')}
              className="bg-white border border-slate-200 px-2 py-1.5 rounded-lg font-semibold text-slate-700 focus:outline-none"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount (₹)</option>
            </select>
            <input
              type="number"
              min="0"
              placeholder={discType === 'percentage' ? 'e.g. 10' : 'e.g. 50'}
              value={discValue}
              onChange={(e) => setDiscValue(e.target.value)}
              className="flex-1 px-2 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none font-bold text-slate-900"
            />
            <button
              onClick={handleApplyDiscount}
              className="px-3 py-1.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {/* Price Calculations */}
      <div className="space-y-1.5 text-xs text-slate-600 pt-1">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span className="font-semibold text-slate-800">₹{subtotal.toLocaleString('en-IN')}</span>
        </div>

        {discountAmount > 0 && (
          <div className="flex items-center justify-between text-emerald-700 font-semibold">
            <span>
              Discount ({discount?.type === 'percentage' ? `${discount.value}%` : `Flat ₹${discount?.value}`})
            </span>
            <span>- ₹{discountAmount.toLocaleString('en-IN')}</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span>Estimated Tax (GST)</span>
          <span className="font-semibold text-slate-800">₹{taxAmount.toLocaleString('en-IN')}</span>
        </div>

        <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-sm">
          <span className="font-extrabold text-slate-900">Grand Total</span>
          <span className="text-xl font-extrabold text-blue-600">
            ₹{grandTotal.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Order Notes */}
      <div className="pt-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold mb-1">
          <FileText className="w-3.5 h-3.5 text-slate-400" />
          <span>Kitchen / Order Notes</span>
        </div>
        <input
          type="text"
          value={notes}
          onChange={(e) => onUpdateNotes(e.target.value)}
          placeholder="e.g. Less spicy, extra sauce, Table 4..."
          className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder:text-slate-400"
        />
      </div>

      {/* Large Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-2">
        <button
          type="button"
          onClick={onHoldOrder}
          disabled={itemCount === 0 || submitting}
          className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors disabled:opacity-40 flex items-center justify-center gap-1.5"
        >
          <PauseCircle className="w-4 h-4 text-amber-600" />
          <span>Hold Order</span>
        </button>

        <button
          type="button"
          onClick={onSubmitOrder}
          disabled={!canCreateOrder || itemCount === 0 || submitting}
          className="py-2.5 px-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors disabled:opacity-40 flex items-center justify-center gap-1.5"
        >
          {submitting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Send className="w-4 h-4" />
          )}
          <span>Create Order</span>
        </button>
      </div>
    </div>
  );
};
