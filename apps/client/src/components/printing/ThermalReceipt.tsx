import { forwardRef } from 'react';
import type { PaperSize, ReceiptData } from './types';

interface ReceiptProps {
  data: ReceiptData;
  paperSize?: PaperSize;
  className?: string;
}

const sizeClassMap: Record<PaperSize, string> = {
  '58mm': 'receipt-58mm',
  '80mm': 'receipt-80mm',
  A4: 'receipt-a4',
};

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const Receipt = forwardRef<HTMLDivElement, ReceiptProps>(
  ({ data, paperSize = '80mm', className = '' }, ref) => {
    const sizeClass = sizeClassMap[paperSize];
    const isA4 = paperSize === 'A4';

    return (
      <div
        ref={ref}
        className={`receipt-print-root receipt-print-area font-mono ${sizeClass} ${className}`}
      >
        {data.isReprint && (
          <div className="receipt-copy-banner">
            ******** COPY / REPRINT ********
          </div>
        )}

        <header className="receipt-header">
          {data.restaurant.logoUrl && (
            <img
              src={data.restaurant.logoUrl}
              alt={data.restaurant.name}
              className="receipt-logo"
            />
          )}
          <h2 className={`receipt-title ${isA4 ? 'text-lg' : 'text-sm'}`}>
            {data.restaurant.name}
          </h2>
          {data.restaurant.address && <p>{data.restaurant.address}</p>}
          {data.restaurant.phone && <p>Phone: {data.restaurant.phone}</p>}
          {data.restaurant.gstNumber && <p>GSTIN: {data.restaurant.gstNumber}</p>}
        </header>

        <hr className="receipt-divider" />

        <section className="receipt-meta">
          <div className="receipt-meta-row">
            <span>Invoice #</span>
            <span className="font-semibold">{data.invoiceNumber}</span>
          </div>
          <div className="receipt-meta-row">
            <span>Order #</span>
            <span>{data.orderNumber}</span>
          </div>
          <div className="receipt-meta-row">
            <span>Date</span>
            <span>{data.date}</span>
          </div>
          <div className="receipt-meta-row">
            <span>Time</span>
            <span>{data.time}</span>
          </div>
          <div className="receipt-meta-row">
            <span>Cashier</span>
            <span>{data.cashierName}</span>
          </div>
          {data.customerName && (
            <div className="receipt-meta-row">
              <span>Customer</span>
              <span>{data.customerName}</span>
            </div>
          )}
          {data.customerPhone && (
            <div className="receipt-meta-row">
              <span>Phone</span>
              <span>{data.customerPhone}</span>
            </div>
          )}
        </section>

        <hr className="receipt-divider" />

        <table className="receipt-items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th className="col-qty">Qty</th>
              <th className="col-price">Price</th>
              <th className="col-total">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, index) => (
              <tr key={`${item.name}-${index}`}>
                <td>{item.name}</td>
                <td className="col-qty">{item.quantity}</td>
                <td className="col-price">{formatCurrency(item.price)}</td>
                <td className="col-total">{formatCurrency(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <hr className="receipt-divider" />

        <section className="receipt-meta">
          <div className="receipt-summary-row">
            <span>Subtotal</span>
            <span>{formatCurrency(data.subtotal)}</span>
          </div>
          {data.discount > 0 && (
            <div className="receipt-summary-row">
              <span>Discount</span>
              <span>-{formatCurrency(data.discount)}</span>
            </div>
          )}
          {data.tax > 0 && (
            <div className="receipt-summary-row">
              <span>Tax (GST)</span>
              <span>+{formatCurrency(data.tax)}</span>
            </div>
          )}
          <hr className="receipt-divider-solid" />
          <div className="receipt-summary-row receipt-grand-total">
            <span>GRAND TOTAL</span>
            <span>{formatCurrency(data.grandTotal)}</span>
          </div>
        </section>

        <hr className="receipt-divider" />

        <section className="receipt-meta">
          <div className="receipt-summary-row">
            <span>Payment Method</span>
            <span className="uppercase font-semibold">{data.paymentMethod}</span>
          </div>
          {data.amountReceived !== undefined && data.amountReceived > 0 && (
            <div className="receipt-summary-row">
              <span>Amount Paid</span>
              <span>{formatCurrency(data.amountReceived)}</span>
            </div>
          )}
          {data.change !== undefined && data.change > 0 && (
            <div className="receipt-summary-row">
              <span>Change Returned</span>
              <span>{formatCurrency(data.change)}</span>
            </div>
          )}
        </section>

        <hr className="receipt-divider" />

        <footer className="receipt-footer">
          <p className="font-semibold">
            {data.restaurant.footerMessage || 'Thank you for dining with us!'}
          </p>
          <p>Visit Again</p>
          {data.restaurant.website && <p>{data.restaurant.website}</p>}
          <div className="receipt-qr-placeholder no-print" aria-hidden="true">
            QR (future)
          </div>
        </footer>
      </div>
    );
  },
);

Receipt.displayName = 'Receipt';

/** Backward-compatible alias */
export const ThermalReceipt = Receipt;
