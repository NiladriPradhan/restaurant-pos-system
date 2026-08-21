import { describe, it, expect } from 'vitest';

export function calculateOrderTotals(
  items: Array<{ price: number; quantity: number }>,
  taxRatePercent: number = 5,
  discountAmount: number = 0
) {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const tax = (afterDiscount * taxRatePercent) / 100;
  const total = afterDiscount + tax;
  return { subtotal, tax, discount: discountAmount, total };
}

describe('POS & Order Calculations', () => {
  it('calculates order subtotal, 5% tax, and total correctly', () => {
    // 2 x Coffee @ 100 = 200
    // 1 x Burger @ 250 = 250
    // Subtotal = 450
    // Tax 5% = 22.50
    // Total = 472.50
    const result = calculateOrderTotals(
      [
        { price: 100, quantity: 2 },
        { price: 250, quantity: 1 },
      ],
      5,
      0
    );

    expect(result.subtotal).toBe(450);
    expect(result.tax).toBeCloseTo(22.5);
    expect(result.total).toBeCloseTo(472.5);
  });
});
