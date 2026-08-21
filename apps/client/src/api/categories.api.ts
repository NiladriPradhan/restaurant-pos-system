import { apiClient } from '../lib/axios';

export interface CategoryItem {
  _id: string;
  id?: string;
  name: string;
  description?: string;
  image?: string;
  displayOrder: number;
  sortOrder?: number;
  isActive: boolean;
  menuCount?: number;
  createdBy?: { id: string; fullName: string; email: string } | null;
  updatedBy?: { id: string; fullName: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateCategoryData {
  name: string;
  description?: string;
  image?: string;
  displayOrder?: number;
  isActive?: boolean;
  status?: string;
}

export interface UpdateCategoryData {
  name?: string;
  description?: string;
  image?: string;
  displayOrder?: number;
  isActive?: boolean;
  status?: string;
}

export const categoriesApi = {
  getCategories: async (params?: CategoryQueryParams) => {
    const res = await apiClient.get('/categories', { params });
    return res.data;
  },

  getCategoryById: async (id: string) => {
    const res = await apiClient.get(`/categories/${id}`);
    return res.data;
  },

  createCategory: async (data: CreateCategoryData) => {
    const res = await apiClient.post('/categories', data);
    return res.data;
  },

  updateCategory: async (id: string, data: UpdateCategoryData) => {
    const res = await apiClient.put(`/categories/${id}`, data);
    return res.data;
  },

  updateCategoryStatus: async (id: string, isActive: boolean) => {
    const res = await apiClient.patch(`/categories/${id}/status`, { isActive });
    return res.data;
  },

  deleteCategory: async (id: string) => {
    const res = await apiClient.delete(`/categories/${id}`);
    return res.data;
  },
};
