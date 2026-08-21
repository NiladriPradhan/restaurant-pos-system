import { apiClient } from '../lib/axios';

export interface RoleItem {
  _id: string;
  id?: string;
  name: string;
  description: string;
  permissions: string[];
  createdAt?: string;
  updatedAt?: string;
}

export const rolesApi = {
  getRoles: async () => {
    const res = await apiClient.get('/roles');
    return res.data;
  },

  getRoleById: async (id: string) => {
    const res = await apiClient.get(`/roles/${id}`);
    return res.data;
  },
};
