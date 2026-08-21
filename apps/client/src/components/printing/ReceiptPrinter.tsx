import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Receipt } from './ThermalReceipt';
import type { PaperSize, ReceiptData } from './types';

interface ReceiptPrinterProps {
  data: ReceiptData;
  paperSize?: PaperSize;
  triggerText?: string;
  onBeforePrint?: () => Promise<void>;
  onAfterPrint?: () => void;
  className?: string;
  disabled?: boolean;
  variant?: 'button' | 'icon-only';
}

function getPageStyle(paperSize: PaperSize): string {
  if (paperSize === 'A4') {
    return `
      @page { size: A4 portrait; margin: 10mm; }
      @media print {
        body { margin: 0; padding: 0; }
        .receipt-print-root.receipt-a4 { width: 100%; max-width: 210mm; }
      }
    `;
  }

  const width = paperSize === '58mm' ? '58mm' : '80mm';
  return `
    @page { size: ${width} auto; margin: 0; }
    @media print {
      body { margin: 0; padding: 0; }
      .receipt-print-root { width: 100%; max-width: ${width}; }
    }
  `;
}

export const ReceiptPrinter: React.FC<ReceiptPrinterProps> = ({
  data,
  paperSize = '80mm',
  triggerText = 'Print Receipt',
  onBeforePrint,
  onAfterPrint,
  className = 'px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded shadow transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
  disabled = false,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: `Receipt_${data.invoiceNumber}`,
    onBeforePrint,
    onAfterPrint,
    pageStyle: getPageStyle(paperSize),
  });

  return (
    <div className="inline-block">
      <div className="hidden">
        <Receipt ref={contentRef} data={data} paperSize={paperSize} />
      </div>

      <button
        type="button"
        onClick={() => handlePrint()}
        className={className}
        disabled={disabled}
      >
        {triggerText}
      </button>
    </div>
  );
};

/** Hidden receipt node for programmatic printing from parent components */
export const HiddenReceiptPrintTarget = React.forwardRef<
  HTMLDivElement,
  { data: ReceiptData; paperSize?: PaperSize }
>(({ data, paperSize = '80mm' }, ref) => (
  <div className="hidden">
    <Receipt ref={ref} data={data} paperSize={paperSize} />
  </div>
));

HiddenReceiptPrintTarget.displayName = 'HiddenReceiptPrintTarget';
