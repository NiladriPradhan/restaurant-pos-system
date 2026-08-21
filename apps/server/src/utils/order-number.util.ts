import { Order } from '../models/index.js';

/**
 * Generates a unique, sequential order number for the current date.
 * Format: ORD-YYYYMMDD-XXXXX (e.g., ORD-20260805-00001)
 */
export async function generateOrderNumber(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  // Fetch order prefix from settings (default 'ORD')
  const { Settings } = await import('../models/settings.model.js');
  const settings = await Settings.findOne();
  const prefix = settings?.order?.orderPrefix?.trim() || 'ORD';
  const datePrefix = `${prefix}-${year}${month}${day}`;

  const lastOrder = await Order.findOne({
    orderNumber: new RegExp(`^${datePrefix}-`),
  })
    .sort({ orderNumber: -1 })
    .select('orderNumber')
    .exec();

  let nextSeq = 1;
  if (lastOrder && lastOrder.orderNumber) {
    const parts = lastOrder.orderNumber.split('-');
    if (parts.length === 3 && parts[2]) {
      const lastSeq = parseInt(parts[2], 10);
      if (!isNaN(lastSeq)) {
        nextSeq = lastSeq + 1;
      }
    }
  }

  const paddedSeq = String(nextSeq).padStart(5, '0');
  return `${datePrefix}-${paddedSeq}`;
}

/**
 * Generates a unique, sequential invoice number for the current date.
 * Format: INV-YYYYMMDD-XXXX (e.g., INV-20260805-0001)
 */
export async function generateInvoiceNumber(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const { Settings } = await import('../models/settings.model.js');
  const settingsInv = await Settings.findOne();
  const invPrefix = settingsInv?.order?.invoicePrefix?.trim() || 'INV';
  const datePrefix = `${invPrefix}-${year}${month}${day}`;

  const lastOrder = await Order.findOne({
    invoiceNumber: new RegExp(`^${datePrefix}-`),
  })
    .sort({ invoiceNumber: -1 })
    .select('invoiceNumber')
    .exec();

  let nextSeq = 1;
  if (lastOrder && lastOrder.invoiceNumber) {
    const parts = lastOrder.invoiceNumber.split('-');
    if (parts.length === 3 && parts[2]) {
      const lastSeq = parseInt(parts[2], 10);
      if (!isNaN(lastSeq)) {
        nextSeq = lastSeq + 1;
      }
    }
  }

  const paddedSeq = String(nextSeq).padStart(4, '0');
  return `${datePrefix}-${paddedSeq}`;
}
