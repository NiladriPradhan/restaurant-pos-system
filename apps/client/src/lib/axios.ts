import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('pos_access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const token = localStorage.getItem('pos_access_token');
      // Only clear non-demo tokens on 401 response from backend
      if (token && !token.startsWith('demo_token_')) {
        localStorage.removeItem('pos_access_token');
        localStorage.removeItem('pos_user');
      }
    }
    return Promise.reject(error);
  }
);
