export const PAYMENT_METHODS = {
  CASH: 'cash',
  UPI: 'upi',
  DEBIT_CARD: 'debit_card',
  CREDIT_CARD: 'credit_card',
  SPLIT: 'split',
} as const;

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: 'Cash',
  upi: 'UPI',
  debit_card: 'Debit Card',
  credit_card: 'Credit Card',
  split: 'Split Payment',
};
