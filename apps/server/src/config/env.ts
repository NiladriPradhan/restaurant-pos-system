import { config } from 'dotenv';
import { resolve } from 'node:path';

config({ path: resolve(process.cwd(), '.env') });
config({ path: resolve(process.cwd(), '../../.env') });

const isProd = process.env.NODE_ENV === 'production';

function required(key: string, devFallback?: string): string {
  const value = process.env[key] ?? (isProd ? undefined : devFallback);
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: Number(process.env.PORT ?? 5000),
  HOST: process.env.HOST ?? 'localhost',
  API_PREFIX: process.env.API_PREFIX ?? '/api',
  CLIENT_URL: required('CLIENT_URL', 'http://localhost:5173'),
  MONGODB_URI: required(
    'MONGODB_URI',
    'mongodb+srv://niladrip347:restaurentposdevQwerty@cluster0.mufkuso.mongodb.net/restaurant_pos?retryWrites=true&w=majority',
  ),
  MONGODB_LOCAL_URI: process.env.MONGODB_LOCAL_URI ?? 'mongodb://127.0.0.1:27017/restaurant_pos',
  JWT_ACCESS_SECRET: required(
    'JWT_ACCESS_SECRET',
    'dev_jwt_access_secret_key_change_in_production',
  ),
  JWT_REFRESH_SECRET: required(
    'JWT_REFRESH_SECRET',
    'dev_jwt_refresh_secret_key_change_in_production',
  ),
  ACCESS_TOKEN_EXPIRES: process.env.ACCESS_TOKEN_EXPIRES ?? '15m',
  REFRESH_TOKEN_EXPIRES: process.env.REFRESH_TOKEN_EXPIRES ?? '7d',
  BCRYPT_SALT_ROUNDS: Number(process.env.BCRYPT_SALT_ROUNDS ?? 10),
  LOG_LEVEL: process.env.LOG_LEVEL ?? 'info',
  CORS_ORIGIN: required('CORS_ORIGIN', 'http://localhost:5173'),
  COOKIE_SECRET: required(
    'COOKIE_SECRET',
    'dev_cookie_secret_key_change_in_production',
  ),
  RATE_LIMIT_WINDOW_MS: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900000),
  RATE_LIMIT_MAX: Number(process.env.RATE_LIMIT_MAX ?? 100),
  UPLOAD_PATH: process.env.UPLOAD_PATH ?? 'uploads',
  MAX_FILE_SIZE: Number(process.env.MAX_FILE_SIZE ?? 5242880),
  TIMEZONE: process.env.TIMEZONE ?? 'Asia/Kolkata',
  DEFAULT_TAX_PERCENT: Number(process.env.DEFAULT_TAX_PERCENT ?? 5),
  DEFAULT_CURRENCY: process.env.DEFAULT_CURRENCY ?? 'INR',
  RECEIPT_PRINTER: process.env.RECEIPT_PRINTER ?? 'default',
} as const;
