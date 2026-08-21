/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useCallback, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Printer, Eye } from 'lucide-react';
import { Receipt } from './ThermalReceipt';
import { receiptsApi } from '../../api/receipts.api';
import type { PaperSize, ReceiptData } from './types';
import { mapReceiptApiToReceiptData } from './types';
import toast from 'react-hot-toast';

interface ReceiptPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ReceiptData;
  orderId?: string;
  canPrint?: boolean;
  canReprint?: boolean;
  onPrintComplete?: () => void;
}

export const ReceiptPreviewModal: React.FC<ReceiptPreviewModalProps> = ({
  isOpen,
  onClose,
  data: initialData,
  orderId,
  canPrint = true,
  canReprint = false,
  onPrintComplete,
}) => {
  const [paperSize, setPaperSize] = useState<PaperSize>('80mm');
  const [receiptData, setReceiptData] = useState<ReceiptData>(initialData);
  const [loading, setLoading] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrintAction = useReactToPrint({
    contentRef,
    documentTitle: `Receipt_${receiptData.invoiceNumber}`,
    pageStyle:
      paperSize === 'A4'
        ? '@page { size: A4 portrait; margin: 10mm; }'
        : `@page { size: ${paperSize} auto; margin: 0; }`,
  });

  const refreshReceipt = useCallback(
    async (action: 'print' | 'reprint') => {
      if (!orderId) return receiptData;

      setLoading(true);
      try {
        const res =
          action === 'reprint'
            ? await receiptsApi.reprintReceipt(orderId)
            : await receiptsApi.printReceipt(orderId);

        if (res?.success && res.data) {
          const mapped = mapReceiptApiToReceiptData(res.data);
          setReceiptData(mapped);
          return mapped;
        }
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to prepare receipt for printing.');
      } finally {
        setLoading(false);
      }
      return receiptData;
    },
    [orderId, receiptData],
  );

  const handlePrint = async () => {
    if (orderId && canPrint) {
      await refreshReceipt('print');
    }
    handlePrintAction();
    onPrintComplete?.();
  };

  const handleReprint = async () => {
    if (!orderId || !canReprint) return;
    await refreshReceipt('reprint');
    handlePrintAction();
    onPrintComplete?.();
  };

  if (!isOpen) return null;

  const previewClass =
    paperSize === 'A4'
      ? 'receipt-preview-frame receipt-a4'
      : `receipt-preview-frame receipt-${paperSize}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 no-print">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50 receipt-preview-controls">
          <h3 className="font-semibold text-gray-800 text-base flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Receipt Preview
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 font-bold text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 py-2 border-b bg-gray-100 text-xs receipt-preview-controls">
          <span className="font-medium text-gray-700">Paper Size:</span>
          {(['58mm', '80mm', 'A4'] as PaperSize[]).map((size) => (
            <label key={size} className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name="paperSize"
                value={size}
                checked={paperSize === size}
                onChange={() => setPaperSize(size)}
              />
              <span>{size === 'A4' ? 'A4 Paper' : `${size} Thermal`}</span>
            </label>
          ))}
        </div>

        <div className="p-4 overflow-y-auto flex-1 bg-gray-200 flex justify-center">
          <div className={previewClass}>
            <Receipt ref={contentRef} data={receiptData} paperSize={paperSize} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-4 py-3 border-t bg-gray-50 receipt-preview-controls">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded transition-colors"
          >
            Close
          </button>
          {canReprint && orderId && (
            <button
              type="button"
              onClick={handleReprint}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-amber-800 bg-amber-100 hover:bg-amber-200 rounded transition-colors disabled:opacity-50"
            >
              Reprint (COPY)
            </button>
          )}
          {canPrint && (
            <button
              type="button"
              onClick={handlePrint}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              {loading ? 'Preparing…' : 'Print Receipt'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
