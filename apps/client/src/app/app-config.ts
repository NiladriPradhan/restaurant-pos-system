export const appConfig = {
  name: import.meta.env.VITE_APP_NAME ?? 'Restaurant POS',
  version: import.meta.env.VITE_APP_VERSION ?? '1.0.0',
  apiUrl:
    import.meta.env.VITE_API_URL ??
    (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
  socketUrl:
    import.meta.env.VITE_SOCKET_URL ??
    (import.meta.env.DEV ? 'http://localhost:5000' : window.location.origin),
  currency: import.meta.env.VITE_CURRENCY ?? '₹',
} as const;
