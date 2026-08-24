/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { CheckCircle2, Printer, RefreshCw, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { receiptsApi } from '../../api/receipts.api';
import { ReceiptPreviewModal } from '../printing/ReceiptPreviewModal';
import { mapReceiptApiToReceiptData, type ReceiptData } from '../printing/types';

interface PaymentSuccessModalProps {
  orderId: string;
  invoiceNumber: string;
  orderNumber: string;
  grandTotal: number;
  paymentMethod?: string;
  onClose: () => void;
  onNewOrder: () => void;
  canPrint?: boolean;
  canReprint?: boolean;
}

export const PaymentSuccessModal: React.FC<PaymentSuccessModalProps> = ({
  orderId,
  invoiceNumber,
  orderNumber,
  grandTotal,
  paymentMethod,
  onClose,
  onNewOrder,
  canPrint = true,
  canReprint = true,
}) => {
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Ensure canPrint defaults to true if undefined
  const effectiveCanPrint = canPrint ?? true;
  const effectiveCanReprint = canReprint ?? true;
  useEffect(() => {
    if (!effectiveCanPrint && !effectiveCanReprint) return;

    receiptsApi
      .getReceiptByOrder(orderId)
      .then((res) => {
        if (res?.success && res.data) {
          setReceiptData(mapReceiptApiToReceiptData(res.data));
        }
      })
      .catch(() => {
        // Receipt preview optional until payment sync completes
      });
  }, [orderId, effectiveCanPrint, effectiveCanReprint]);

  const openPrintPreview = async () => {
    setLoading(true);
    try {
      const res = effectiveCanPrint
        ? await receiptsApi.printReceipt(orderId)
        : await receiptsApi.getReceiptByOrder(orderId);

      if (res?.success && res.data) {
        setReceiptData(mapReceiptApiToReceiptData(res.data));
        setPreviewOpen(true);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Unable to load receipt.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto">
          <div className="bg-emerald-600 text-white p-5 sm:p-6 text-center relative">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 text-emerald-200 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 ring-4 ring-white/30">
              <CheckCircle2 className="w-9 h-9 text-white" />
            </div>
            <h2 className="text-xl font-extrabold tracking-tight">Payment Successful!</h2>
            <p className="text-emerald-100 text-xs mt-1">Receipt is ready to print.</p>
          </div>

          <div className="p-5 space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Invoice #
                </p>
                <p className="font-bold text-blue-700 font-mono">{invoiceNumber}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Order #
                </p>
                <p className="font-bold text-slate-800 font-mono">{orderNumber}</p>
              </div>
            </div>

            <div className="flex justify-between items-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
              <span className="text-slate-600">Amount Paid</span>
              <span className="text-lg font-extrabold text-emerald-700">
                ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {paymentMethod && (
              <p className="text-center text-slate-500 text-xs">
                Paid via <span className="font-semibold uppercase">{paymentMethod}</span>
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              {effectiveCanPrint && (
                <button
                  type="button"
                  onClick={openPrintPreview}
                  disabled={loading}
                  className="py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Printer className="w-4 h-4" />
                  {loading ? 'Loading…' : 'Print Receipt'}
                </button>
              )}
              <button
                type="button"
                onClick={onNewOrder}
                className="py-2.5 text-sm font-bold text-white bg-slate-700 hover:bg-slate-800 rounded-xl flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                New Order
              </button>
            </div>
          </div>
        </div>
      </div>

      {receiptData && previewOpen && (
        <ReceiptPreviewModal
          isOpen={previewOpen}
          onClose={() => setPreviewOpen(false)}
          data={receiptData}
          orderId={orderId}
          canPrint={effectiveCanPrint}
          canReprint={effectiveCanReprint}
        />
      )}
    </>
  );
};
