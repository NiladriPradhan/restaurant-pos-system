import { describe, it, expect } from 'vitest';

export function processCashPayment(totalDue: number, cashReceived: number) {
  if (cashReceived < totalDue) {
    throw new Error('Insufficient payment amount');
  }
  return { change: cashReceived - totalDue, isPaid: true };
}

export function processSplitPayment(totalDue: number, payments: Array<{ mode: string; amount: number }>) {
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const remaining = Math.max(0, totalDue - totalPaid);
  return { totalPaid, remaining, isFullyPaid: remaining === 0 };
}

describe('Payment System Tests', () => {
  it('calculates cash change correctly', () => {
    const payment = processCashPayment(500, 600);
    expect(payment.change).toBe(100);
    expect(payment.isPaid).toBe(true);
  });

  it('rejects cash payment if underpaid', () => {
    expect(() => processCashPayment(500, 400)).toThrow('Insufficient payment amount');
  });

  it('handles split payments across Cash and UPI accurately', () => {
    const result = processSplitPayment(1000, [
      { mode: 'cash', amount: 400 },
      { mode: 'upi', amount: 600 },
    ]);

    expect(result.totalPaid).toBe(1000);
    expect(result.remaining).toBe(0);
    expect(result.isFullyPaid).toBe(true);
  });
});
