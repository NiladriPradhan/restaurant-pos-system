import { apiClient } from '../lib/axios';

export type MenuItemType = 'Veg' | 'Non-Veg' | 'Beverage';

export interface MenuItemData {
  _id: string;
  id?: string;
  name: string;
  category: {
    _id: string;
    id?: string;
    name: string;
    image?: string;
    isActive?: boolean;
  } | string;
  sku: string;
  price: number;
  costPrice?: number;
  taxPercentage: number;
  discount?: number;
  preparationTime?: number;
  itemType: MenuItemType;
  image?: string;
  description?: string;
  available: boolean;
  featured?: boolean;
  createdBy?: { id: string; fullName: string; email: string } | null;
  updatedBy?: { id: string; fullName: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface MenuQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  available?: boolean;
  itemType?: MenuItemType;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  minPrice?: number;
  maxPrice?: number;
}

export interface CreateMenuItemData {
  name: string;
  category: string;
  sku?: string;
  price: number;
  costPrice?: number;
  taxPercentage?: number;
  discount?: number;
  preparationTime?: number;
  itemType?: MenuItemType;
  image?: string;
  description?: string;
  available?: boolean;
  featured?: boolean;
}

export interface UpdateMenuItemData {
  name?: string;
  category?: string;
  sku?: string;
  price?: number;
  costPrice?: number;
  taxPercentage?: number;
  discount?: number;
  preparationTime?: number;
  itemType?: MenuItemType;
  image?: string;
  description?: string;
  available?: boolean;
  featured?: boolean;
}

export const menuApi = {
  getMenuItems: async (params?: MenuQueryParams) => {
    const res = await apiClient.get('/menu', { params });
    return res.data;
  },

  getMenuItemById: async (id: string) => {
    const res = await apiClient.get(`/menu/${id}`);
    return res.data;
  },

  createMenuItem: async (data: CreateMenuItemData) => {
    const res = await apiClient.post('/menu', data);
    return res.data;
  },

  updateMenuItem: async (id: string, data: UpdateMenuItemData) => {
    const res = await apiClient.put(`/menu/${id}`, data);
    return res.data;
  },

  updateMenuAvailability: async (id: string, available: boolean) => {
    const res = await apiClient.patch(`/menu/${id}/availability`, { available });
    return res.data;
  },

  deleteMenuItem: async (id: string) => {
    const res = await apiClient.delete(`/menu/${id}`);
    return res.data;
  },
};
