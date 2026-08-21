import { Payment } from '../models/index.js';

/**
 * Generates a unique, sequential bill number for the current date.
 * Format: BILL-YYYYMMDD-XXXXX (e.g., BILL-20260804-00001)
 */
export async function generateBillNumber(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const datePrefix = `BILL-${year}${month}${day}`;

  const lastPayment = await Payment.findOne({
    billNumber: new RegExp(`^${datePrefix}-`),
  })
    .sort({ billNumber: -1 })
    .select('billNumber')
    .exec();

  let nextSeq = 1;
  if (lastPayment && lastPayment.billNumber) {
    const parts = lastPayment.billNumber.split('-');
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
