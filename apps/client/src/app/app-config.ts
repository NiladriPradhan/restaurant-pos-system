import { API_BASE_URL } from '../config/api';

const getSocketUrl = (): string => {
  const envSocket = import.meta.env.VITE_SOCKET_URL;
  if (envSocket && typeof envSocket === 'string' && envSocket.trim() !== '') {
    return envSocket.trim().replace(/\/+$/, '');
  }
  return import.meta.env.DEV
    ? 'http://localhost:5000'
    : 'https://restaurant-pos-system-backend-17dt.onrender.com';
};

export const appConfig = {
  name: import.meta.env.VITE_APP_NAME ?? 'Restaurant POS',
  version: import.meta.env.VITE_APP_VERSION ?? '1.0.0',
  apiUrl: API_BASE_URL,
  socketUrl: getSocketUrl(),
  currency: import.meta.env.VITE_CURRENCY ?? '₹',
} as const;
