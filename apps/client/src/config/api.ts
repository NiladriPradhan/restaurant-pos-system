const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '') {
    const trimmed = envUrl.trim().replace(/\/+$/, '');
    return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
  }
  return import.meta.env.DEV
    ? 'http://localhost:5000/api'
    : 'https://restaurant-pos-system-backend-17dt.onrender.com/api';
};

export const API_BASE_URL = getApiBaseUrl();
