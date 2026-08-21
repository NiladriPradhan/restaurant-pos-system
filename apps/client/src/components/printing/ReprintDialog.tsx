/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from 'react';
import { Search, Printer, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { receiptsApi } from '../../api/receipts.api';
import { ReceiptPreviewModal } from './ReceiptPreviewModal';
import { mapReceiptApiToReceiptData, type ReceiptData } from './types';

interface ReprintDialogProps {
  isOpen: boolean;
  onClose: () => void;
  initialInvoiceNumber?: string;
  initialOrderId?: string;
}

export const ReprintDialog: React.FC<ReprintDialogProps> = ({
  isOpen,
  onClose,
  initialInvoiceNumber = '',
  initialOrderId,
}) => {
  const [invoiceNumber, setInvoiceNumber] = useState(initialInvoiceNumber);
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [resolvedOrderId, setResolvedOrderId] = useState<string | undefined>(initialOrderId);

  if (!isOpen) return null;

  const handleSearch = async () => {
    const query = invoiceNumber.trim();
    if (!query) {
      toast.error('Enter an invoice number to search.');
      return;
    }

    setLoading(true);
    try {
      const res = await receiptsApi.getReceiptByInvoice(query);
      if (res?.success && res.data) {
        setReceiptData(mapReceiptApiToReceiptData(res.data));
        setResolvedOrderId(res.data.orderId);
        setPreviewOpen(true);
      } else {
        toast.error('Invoice not found.');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to find invoice.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickReprint = async () => {
    const targetOrderId = resolvedOrderId || initialOrderId;
    if (!targetOrderId) {
      await handleSearch();
      return;
    }

    setLoading(true);
    try {
      const res = await receiptsApi.reprintReceipt(targetOrderId);
      if (res?.success && res.data) {
        setReceiptData(mapReceiptApiToReceiptData(res.data));
        setResolvedOrderId(res.data.orderId);
        setPreviewOpen(true);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Reprint failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <h3 className="font-semibold text-slate-800">Reprint Receipt</h3>
            <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <p className="text-sm text-slate-600">
              Search by invoice number to preview and reprint a receipt. Reprinted copies show a
              COPY watermark.
            </p>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="e.g. INV-20260804-00001"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={handleSearch}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50"
              >
                Search
              </button>
            </div>

            {(resolvedOrderId || initialOrderId) && (
              <button
                type="button"
                onClick={handleQuickReprint}
                disabled={loading}
                className="w-full py-2.5 text-sm font-medium text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Printer className="w-4 h-4" />
                Reprint Selected Order
              </button>
            )}
          </div>
        </div>
      </div>

      {receiptData && previewOpen && (
        <ReceiptPreviewModal
          isOpen={previewOpen}
          onClose={() => {
            setPreviewOpen(false);
            onClose();
          }}
          data={receiptData}
          orderId={resolvedOrderId}
          canPrint={false}
          canReprint
        />
      )}
    </>
  );
};
