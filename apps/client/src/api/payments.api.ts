import { apiClient } from '../lib/axios';

export interface ProcessPaymentPayload {
  orderId: string;
  paymentMethod: 'cash' | 'upi' | 'card' | 'split';
  amountReceived?: number; // cash only
  splitBreakdown?: { method: string; amount: number }[]; // split
  transactionId?: string; // upi/card
  notes?: string;
}

export const paymentsApi = {
  // Process a payment for an order
  processPayment: async (payload: ProcessPaymentPayload) => {
    const res = await apiClient.post('/payments', payload);
    return res.data;
  },

  // Get a single payment by id
  getPayment: async (id: string) => {
    const res = await apiClient.get(`/payments/${id}`);
    return res.data;
  },

  // List payments (used by manager screens)
  getPayments: async (params?: {
    page?: number;
    limit?: number;
    paymentMethod?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const res = await apiClient.get('/payments', { params });
    return res.data;
  },

  // Refund (future implementation)
  refundPayment: async (id: string, reason: string) => {
    const res = await apiClient.post(`/payments/${id}/refund`, { reason });
    return res.data;
  },
};
