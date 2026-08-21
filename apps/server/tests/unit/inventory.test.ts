import { describe, it, expect } from 'vitest';

export function calculateNewStock(currentStock: number, deductionQty: number): number {
  return Math.max(0, currentStock - deductionQty);
}

describe('Inventory Calculation Tests', () => {
  it('deducts inventory accurately based on order quantity', () => {
    const initialBeansGrams = 5000;
    const cappuccinoRequirement = 18; // 18g coffee per cup
    const orderQty = 2; // 2 Cappuccinos

    const totalDeduction = cappuccinoRequirement * orderQty; // 36g
    const remainingStock = calculateNewStock(initialBeansGrams, totalDeduction);

    expect(remainingStock).toBe(4964);
  });

  it('prevents negative inventory overflow unless explicitly allowed', () => {
    const currentStock = 5;
    const requestedDeduction = 10;
    const remaining = calculateNewStock(currentStock, requestedDeduction);
    expect(remaining).toBe(0);
  });
});
