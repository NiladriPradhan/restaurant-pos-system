import { apiClient } from '../lib/axios';
import type {
  CustomerQueryParams,
  CreateCustomerData,
  UpdateCustomerData,
} from '@restaurant-pos/types';

export const customersApi = {
  getCustomers: async (params?: CustomerQueryParams) => {
    const res = await apiClient.get('/customers', { params });
    return res.data;
  },

  searchCustomers: async (keyword: string) => {
    const res = await apiClient.get('/customers/search', { params: { keyword } });
    return res.data;
  },

  getCustomerById: async (id: string) => {
    const res = await apiClient.get(`/customers/${id}`);
    return res.data;
  },

  getCustomerOrders: async (id: string, params?: { page?: number; limit?: number }) => {
    const res = await apiClient.get(`/customers/${id}/orders`, { params });
    return res.data;
  },

  createCustomer: async (data: CreateCustomerData) => {
    const res = await apiClient.post('/customers', data);
    return res.data;
  },

  updateCustomer: async (id: string, data: UpdateCustomerData) => {
    const res = await apiClient.put(`/customers/${id}`, data);
    return res.data;
  },

  deleteCustomer: async (id: string) => {
    const res = await apiClient.delete(`/customers/${id}`);
    return res.data;
  },
};
