export type PaymentMethod = 'cash' | 'upi' | 'debit_card' | 'credit_card' | 'split';

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  transactionRef?: string;
  createdAt: string;
}
