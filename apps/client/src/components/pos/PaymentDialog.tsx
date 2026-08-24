/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { processPaymentSchema, type ProcessPaymentInput } from '@restaurant-pos/validation';
import { paymentsApi } from '../../api/payments.api';
import { toast } from 'react-hot-toast';
import { X } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';

interface PaymentDialogProps {
  orderId: string;
  grandTotal: number;
  onClose: () => void;
  onSuccess: (paymentInfo: unknown) => void;
}

// Define the exact payload type expected by the API (discriminated union)
type PaymentPayload =
  | {
    orderId: string;
    paymentMethod: 'cash';
    amountReceived: number;
    notes?: string;
  }
  | {
    orderId: string;
    paymentMethod: 'upi' | 'card';
    transactionId: string;
    notes?: string;
  }
  | {
    orderId: string;
    paymentMethod: 'split';
    splitBreakdown: Array<{ method: 'cash' | 'upi' | 'card'; amount: number }>;
    notes?: string;
  };

export const PaymentDialog: React.FC<PaymentDialogProps> = ({
  orderId,
  grandTotal,
  onClose,
  onSuccess,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const { data: settingsData } = useSettings();
  const settings = settingsData?.data;
  const currencySymbol = settings?.regional?.currencySymbol || settings?.currencySymbol || '₹';
  const enabledMethods = settings?.payment?.enabledMethods || ['cash', 'upi', 'card', 'debit'];

  const form = useForm<ProcessPaymentInput>({
    resolver: zodResolver(processPaymentSchema) as any,
    defaultValues: {
      orderId,
      paymentMethod: (enabledMethods[0] as any) || "cash",
      amountReceived: grandTotal,
      transactionId: "",
      splitBreakdown: [],
      notes: "",
    },
  });

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = form;

  const paymentMethod = watch('paymentMethod');

  // No explicit `SubmitHandler` type – TypeScript infers from the parameter
  const onSubmit = async (data: ProcessPaymentInput) => {
    setSubmitting(true);

    try {
      // Early validation for split payments
      if (data.paymentMethod === "split") {
        if (
          !Array.isArray(data.splitBreakdown) ||
          data.splitBreakdown.length < 2
        ) {
          toast.error("Split payment requires at least two entries.");
          return;
        }
      }

      let payload: PaymentPayload;

      if (data.paymentMethod === "cash") {
        payload = {
          orderId,
          paymentMethod: "cash",
          amountReceived:
            typeof data.amountReceived === "number" &&
              !Number.isNaN(data.amountReceived)
              ? data.amountReceived
              : grandTotal,
          notes: data.notes || undefined,
        };
      } else if (
        data.paymentMethod === "upi" ||
        data.paymentMethod === "card"
      ) {
        payload = {
          orderId,
          paymentMethod: data.paymentMethod,
          transactionId: data.transactionId,
          notes: data.notes || undefined,
        };
      } else {
        payload = {
          orderId,
          paymentMethod: "split",
          splitBreakdown: data.splitBreakdown!,
          notes: data.notes || undefined,
        };
      }

      console.log("Sending payment payload:", payload);

      const payment = await paymentsApi.processPayment(payload);

      toast.success("Payment processed successfully!");

      onSuccess(payment);
    } catch (err: any) {
      const data = err?.response?.data;
      // If backend returned field-level errors, show the first one; else fallback to message
      if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
        const fieldErrors = data.errors.map((e: any) => `${e.field}: ${e.message}`).join('\n');
        toast.error(fieldErrors);
      } else {
        const msg = data?.message ?? 'Payment failed. Please try again.';
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-4 sm:p-6 relative animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold mb-4 text-slate-800">Process Payment</h2>
        <p className="mb-4 text-sm text-slate-600">
          Grand Total: <span className="font-semibold">{currencySymbol}{grandTotal.toLocaleString('en-IN')}</span>
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Payment Method</label>
            <Controller
              name="paymentMethod"
              control={control}
              render={({ field }) => (
                <select
                  {...field}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {enabledMethods.includes('cash') && <option value="cash">Cash</option>}
                  {enabledMethods.includes('upi') && <option value="upi">UPI</option>}
                  {(enabledMethods.includes('card') || enabledMethods.includes('debit')) && (
                    <option value="card">Card</option>
                  )}
                  {enabledMethods.length > 1 && <option value="split">Split Payment</option>}
                </select>
              )}
            />
            {errors.paymentMethod && (
              <p className="text-red-600 text-xs mt-1">{errors.paymentMethod.message}</p>
            )}
          </div>

          {/* Cash */}
          {paymentMethod === 'cash' && (
            <Controller
              name="amountReceived"
              control={control}
              render={({ field }) => (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Amount Received</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Enter cash received"
                    {...field}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e.target.valueAsNumber)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.amountReceived && (
                    <p className="text-red-600 text-xs mt-1">{errors.amountReceived.message}</p>
                  )}
                </div>
              )}
            />
          )}

          {/* UPI / Card */}
          {(paymentMethod === 'upi' || paymentMethod === 'card') && (
            <Controller
              name="transactionId"
              control={control}
              render={({ field }) => (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Transaction ID</label>
                  <input
                    type="text"
                    placeholder="Enter transaction reference"
                    {...field}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.transactionId && (
                    <p className="text-red-600 text-xs mt-1">{errors.transactionId.message}</p>
                  )}
                </div>
              )}
            />
          )}

          {/* Split */}
          {paymentMethod === 'split' && (
            <Controller
              name="splitBreakdown"
              control={control}
              render={({ field }) => (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Split Breakdown</label>
                  <textarea
                    name={field.name}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    value={typeof field.value === 'string' ? field.value : JSON.stringify(field.value || [])}
                    placeholder='[{"method":"cash","amount":100},{"method":"upi","amount":200}]'
                    rows={4}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        field.onChange(parsed);
                      } catch {
                        field.onChange(e.target.value as any);
                      }
                    }}
                  />
                  {errors.splitBreakdown && (
                    <p className="text-red-600 text-xs mt-1">{errors.splitBreakdown.message}</p>
                  )}
                </div>
              )}
            />
          )}

          {/* Notes (optional) */}
          <Controller
            name="notes"
            control={control}
            render={({ field }) => (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes (optional)</label>
                <textarea
                  {...field}
                  rows={2}
                  placeholder="Add any notes..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          />

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              {submitting ? 'Processing...' : 'Confirm Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};