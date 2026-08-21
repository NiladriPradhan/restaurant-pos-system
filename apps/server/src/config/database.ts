import { env } from './env.js';

export const databaseConfig = {
  uri: env.MONGODB_URI,
  options: {
    autoIndex: env.NODE_ENV !== 'production',
    serverSelectionTimeoutMS: Number(process.env.MONGODB_TIMEOUT_MS ?? 10000),
  },
} as const;
