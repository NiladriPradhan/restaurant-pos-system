export const env = {
  appName: import.meta.env.VITE_APP_NAME,
  apiUrl: import.meta.env.VITE_API_URL,
  socketUrl: import.meta.env.VITE_SOCKET_URL,
  appVersion: import.meta.env.VITE_APP_VERSION,
  currency: import.meta.env.VITE_CURRENCY,
  defaultLanguage: import.meta.env.VITE_DEFAULT_LANGUAGE,
} as const;
