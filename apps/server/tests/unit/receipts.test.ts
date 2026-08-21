import { describe, it, expect } from 'vitest';

export interface ReceiptData {
  restaurantName: string;
  orderNumber: string;
  items: Array<{ name: string; qty: number; price: number }>;
  taxRate: number;
}

export function formatReceiptData(data: ReceiptData) {
  const subtotal = data.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = (subtotal * data.taxRate) / 100;
  const grandTotal = subtotal + tax;
  return { ...data, subtotal, tax, grandTotal };
}

describe('Receipt Printing Tests', () => {
  it('formats receipt totals matching order and tax rate', () => {
    const receipt = formatReceiptData({
      restaurantName: 'Test Diner',
      orderNumber: 'ORD-001',
      items: [{ name: 'Burger', qty: 2, price: 150 }],
      taxRate: 5,
    });

    expect(receipt.subtotal).toBe(300);
    expect(receipt.tax).toBe(15);
    expect(receipt.grandTotal).toBe(315);
  });
});
