import { env } from './env.js';

export const jwtConfig = {
  accessSecret: env.JWT_ACCESS_SECRET,
  refreshSecret: env.JWT_REFRESH_SECRET,
  accessExpires: env.ACCESS_TOKEN_EXPIRES,
  refreshExpires: env.REFRESH_TOKEN_EXPIRES,
} as const;
