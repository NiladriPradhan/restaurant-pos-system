import { Purchase } from '../models/index.js';

export async function generatePurchaseNumber(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');

  const prefix = `PO-${year}${month}`;

  // Find the latest purchase with this month prefix
  const latest = await Purchase.findOne({ purchaseNumber: { $regex: `^${prefix}-` } })
    .sort({ purchaseNumber: -1 })
    .lean();

  let sequence = 1;
  if (latest && latest.purchaseNumber) {
    const parts = latest.purchaseNumber.split('-');
    const lastSeq = parseInt(parts[parts.length - 1] || '0', 10);
    if (!isNaN(lastSeq)) {
      sequence = lastSeq + 1;
    }
  }

  return `${prefix}-${String(sequence).padStart(4, '0')}`;
}
