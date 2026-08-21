import { apiClient } from '../lib/axios';

export const kitchenApi = {
  getKitchenOrders: async (params?: { page?: number; limit?: number; status?: string; search?: string }) => {
    const res = await apiClient.get('/kitchen/orders', { params });
    return res.data;
  },

  updateKitchenStatus: async (orderId: string, status: string) => {
    const res = await apiClient.patch(`/kitchen/orders/${orderId}/status`, { status });
    return res.data;
  },
};
