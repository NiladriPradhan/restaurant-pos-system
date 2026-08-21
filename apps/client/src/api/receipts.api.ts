import { apiClient } from '../lib/axios';
import type { ReceiptApiResponse } from '../components/printing/types';

export const receiptsApi = {
  getReceiptByOrder: async (orderId: string) => {
    const res = await apiClient.get<{ success: boolean; data: ReceiptApiResponse; message: string }>(
      `/receipts/order/${orderId}`,
    );
    return res.data;
  },

  getReceiptByInvoice: async (invoiceNumber: string) => {
    const res = await apiClient.get<{ success: boolean; data: ReceiptApiResponse; message: string }>(
      `/receipts/invoice/${encodeURIComponent(invoiceNumber)}`,
    );
    return res.data;
  },

  printReceipt: async (orderId: string) => {
    const res = await apiClient.post<{ success: boolean; data: ReceiptApiResponse; message: string }>(
      `/receipts/order/${orderId}/print`,
    );
    return res.data;
  },

  reprintReceipt: async (orderId: string) => {
    const res = await apiClient.post<{ success: boolean; data: ReceiptApiResponse; message: string }>(
      `/receipts/order/${orderId}/reprint`,
    );
    return res.data;
  },
};
