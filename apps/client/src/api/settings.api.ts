import { apiClient } from '../lib/axios';
import type { RestaurantSettings, UpdateRestaurantSettingsData } from '@restaurant-pos/types';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const settingsApi = {
  getSettings: async (): Promise<ApiResponse<RestaurantSettings>> => {
    const response = await apiClient.get<ApiResponse<RestaurantSettings>>('/settings');
    return response.data;
  },

  updateSettings: async (data: UpdateRestaurantSettingsData): Promise<ApiResponse<RestaurantSettings>> => {
    const response = await apiClient.put<ApiResponse<RestaurantSettings>>('/settings', data);
    return response.data;
  },

  uploadLogo: async (logo: string): Promise<ApiResponse<RestaurantSettings>> => {
    const response = await apiClient.post<ApiResponse<RestaurantSettings>>('/settings/logo', { logo });
    return response.data;
  },

  deleteLogo: async (): Promise<ApiResponse<RestaurantSettings>> => {
    const response = await apiClient.delete<ApiResponse<RestaurantSettings>>('/settings/logo');
    return response.data;
  },
};
