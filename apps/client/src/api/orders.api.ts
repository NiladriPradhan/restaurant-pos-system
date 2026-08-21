import { apiClient } from '../lib/axios';

export interface CartItemPayload {
  menuItem: string;
  quantity: number;
}

export interface DiscountPayload {
  type: 'percentage' | 'fixed';
  value: number;
}

export interface CalculateCartPayload {
  items: CartItemPayload[];
  discount?: DiscountPayload;
}

export interface CreateOrderPayload {
  customer?: string | null;
  items: CartItemPayload[];
  discount?: DiscountPayload;
  paymentMethod?: 'cash' | 'upi' | 'card' | 'split' | 'pending';
  orderStatus?: 'pending' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  notes?: string;
}

export const ordersApi = {
  calculateCart: async (payload: CalculateCartPayload) => {
    const res = await apiClient.post('/orders/calculate', payload);
    return res.data;
  },

  createOrder: async (payload: CreateOrderPayload) => {
    const res = await apiClient.post('/orders', payload);
    return res.data;
  },

  getOrders: async (params?: { page?: number; limit?: number; status?: string; search?: string }) => {
    const res = await apiClient.get('/orders', { params });
    return res.data;
  },

  getOrderById: async (id: string) => {
    const res = await apiClient.get(`/orders/${id}`);
    return res.data;
  },

  updateOrderStatus: async (id: string, status: string) => {
    const res = await apiClient.patch(`/orders/${id}/status`, { status });
    return res.data;
  },

  updateKitchenStatus: async (id: string, status: string) => {
    const res = await apiClient.patch(`/orders/${id}/kitchen-status`, { status });
    return res.data;
  },

  updateFulfillmentStatus: async (id: string, status: string) => {
    const res = await apiClient.patch(`/orders/${id}/fulfillment-status`, { status });
    return res.data;
  },

  cancelOrder: async (id: string) => {
    const res = await apiClient.patch(`/orders/${id}/cancel`);
    return res.data;
  },
};
