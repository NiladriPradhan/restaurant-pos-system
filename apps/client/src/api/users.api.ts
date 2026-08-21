import { apiClient } from '../lib/axios';

export interface UserItem {
  id: string;
  fullName: string;
  username?: string | null;
  email: string;
  phone: string;
  role: {
    id: string;
    name: string;
    description?: string;
    permissions?: string[];
  } | string;
  roleName?: string;
  isActive: boolean;
  lastLogin?: string | null;
  createdBy?: { id: string; fullName: string; email: string } | null;
  updatedBy?: { id: string; fullName: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isActive?: boolean;
}

export interface CreateUserData {
  fullName: string;
  username?: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  isActive?: boolean;
}

export interface UpdateUserData {
  fullName?: string;
  username?: string;
  email?: string;
  phone?: string;
  password?: string;
  role?: string;
  isActive?: boolean;
}

export const usersApi = {
  getUsers: async (params?: UserQueryParams) => {
    const res = await apiClient.get('/users', { params });
    return res.data;
  },

  getUserById: async (id: string) => {
    const res = await apiClient.get(`/users/${id}`);
    return res.data;
  },

  createUser: async (data: CreateUserData) => {
    const res = await apiClient.post('/users', data);
    return res.data;
  },

  updateUser: async (id: string, data: UpdateUserData) => {
    const res = await apiClient.put(`/users/${id}`, data);
    return res.data;
  },

  updateUserStatus: async (id: string, isActive: boolean) => {
    const res = await apiClient.patch(`/users/${id}/status`, { isActive });
    return res.data;
  },

  deleteUser: async (id: string) => {
    const res = await apiClient.delete(`/users/${id}`);
    return res.data;
  },
};
